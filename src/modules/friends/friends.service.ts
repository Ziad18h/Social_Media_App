import { Types } from "mongoose";
import UserModel from "../../DB/models/user.model";
import { FriendRequestModel } from "../../DB/models/friend-request.model";
import { NotificationModel } from "../../DB/models/notification.model";
import redisService from "../../common/Services/redis.service";
import SocketGateway from "../realtime/socket.getway";

class FriendsService {
    
    async sendRequest(senderId: string, receiverId: string) {
        if (senderId === receiverId) {
            throw new Error("لا يمكنك إرسال طلب صداقة لنفسك");
        }

        const receiverUser = await UserModel.findById(receiverId);
        if (!receiverUser) {
            throw new Error("المستخدم غير موجود");
        }

        const senderUser = await UserModel.findById(senderId);
        if (senderUser?.friends?.includes(new Types.ObjectId(receiverId))) {
            throw new Error("أنتما أصدقاء بالفعل");
        }

        const existingRequest = await FriendRequestModel.findOne({
            $or: [
                { sender: senderId, receiver: receiverId },
                { sender: receiverId, receiver: senderId }
            ],
            status: "pending"
        });

        if (existingRequest) {
            throw new Error("يوجد طلب صداقة معلق بالفعل");
        }

        const newRequest = await FriendRequestModel.create({
            sender: senderId,
            receiver: receiverId,
            status: "pending"
        });

        const notificationContent = `أرسل لك ${senderUser?.firstName} ${senderUser?.lastName} طلب صداقة.`;
        const notification = await NotificationModel.create({
            recipient: receiverId,
            sender: senderId,
            type: "friend_request",
            content: notificationContent
        });

        const receiverSocketIds = await redisService.getSockets(new Types.ObjectId(receiverId));
        if (receiverSocketIds && receiverSocketIds.length > 0 && SocketGateway.io) {
            receiverSocketIds.forEach(socketId => {
                SocketGateway.io!.to(socketId).emit("new_notification", {
                    id: notification._id,
                    content: notificationContent,
                    type: "friend_request",
                    sender: {
                        _id: senderUser?._id,
                        name: `${senderUser?.firstName} ${senderUser?.lastName}`,
                        profilePicture: senderUser?.profilePicture
                    }
                });
            });
        }

        return newRequest;
    }

    async acceptRequest(receiverId: string, requestId: string) {
        const request = await FriendRequestModel.findById(requestId);
        if (!request || request.status !== "pending") {
            throw new Error("طلب الصداقة غير موجود أو غير معلق");
        }

        if (request.receiver.toString() !== receiverId) {
            throw new Error("ليس لديك الصلاحية لقبول هذا الطلب");
        }

        request.status = "accepted";
        await request.save();

        await UserModel.findByIdAndUpdate(request.sender, { $addToSet: { friends: request.receiver } });
        await UserModel.findByIdAndUpdate(request.receiver, { $addToSet: { friends: request.sender } });

        const receiverUser = await UserModel.findById(receiverId);
        const notificationContent = `وافق ${receiverUser?.firstName} ${receiverUser?.lastName} على طلب الصداقة الخاص بك.`;
        const notification = await NotificationModel.create({
            recipient: request.sender,
            sender: receiverId,
            type: "accept_request",
            content: notificationContent
        });

        const senderSocketIds = await redisService.getSockets(request.sender);
        if (senderSocketIds && senderSocketIds.length > 0 && SocketGateway.io) {
            senderSocketIds.forEach(socketId => {
                SocketGateway.io!.to(socketId).emit("new_notification", {
                    id: notification._id,
                    content: notificationContent,
                    type: "accept_request",
                    sender: {
                        _id: receiverUser?._id,
                        name: `${receiverUser?.firstName} ${receiverUser?.lastName}`,
                        profilePicture: receiverUser?.profilePicture
                    }
                });
            });
        }

        return request;
    }

    async rejectRequest(receiverId: string, requestId: string) {
        const request = await FriendRequestModel.findById(requestId);
        if (!request || request.status !== "pending") {
            throw new Error("طلب الصداقة غير موجود أو غير معلق");
        }

        if (request.receiver.toString() !== receiverId) {
            throw new Error("ليس لديك الصلاحية لرفض هذا الطلب");
        }

        request.status = "rejected";
        await request.save();

        return request;
    }

    async removeFriend(userId: string, friendId: string) {
        await UserModel.findByIdAndUpdate(userId, { $pull: { friends: friendId } });
        await UserModel.findByIdAndUpdate(friendId, { $pull: { friends: userId } });

        await FriendRequestModel.deleteMany({
            $or: [
                { sender: userId, receiver: friendId },
                { sender: friendId, receiver: userId }
            ]
        });

        return { message: "تم إزالة الصديق بنجاح" };
    }

    async listFriends(userId: string) {
        const user = await UserModel.findById(userId).populate({
            path: "friends",
            select: "firstName lastName profilePicture email"
        });
        return user ? user.friends : [];
    }

    async listPendingRequests(userId: string) {
        return await FriendRequestModel.find({
            receiver: userId,
            status: "pending"
        }).populate({
            path: "sender",
            select: "firstName lastName profilePicture email"
        });
    }
}

export default new FriendsService();
