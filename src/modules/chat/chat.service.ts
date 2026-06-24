import { Request, Response, NextFunction } from "express";
import { AppEror } from "../../common/utilties/global-error-handler";
import { SuccessResponse } from "../../common/utilties/response.success";
import ChatReposetories from "../../DB/Reposetories/chat.reposetories";
import UserReposetories from "../../DB/Reposetories/user.reposetories";
import { Server, Socket } from "socket.io";
import redisService from "../../common/Services/redis.service";
import { S3Service } from "../../common/Services/s3.service";
import { Types } from "mongoose";
import { v4 as uuidv4 } from "uuid";

class ChatService {
    private readonly _userRepo = new UserReposetories();
    private readonly _chatRepo = new ChatReposetories();
    private readonly _s3Service = new S3Service();
    constructor() {}
    // rest apis
  getChat = async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params
    let { page, limit = 5 } = req.query as unknown as { page: number, limit: number }
    if (page < 0 || !page) page = 1
    page = page * 1 || 1
    limit = limit * 1 || 5
    const chat = await this._chatRepo.findOne({
        participants: {
            $all: [userId, req?.user?._id]
        },
        group: { $exists: false }
    }, 
    {
        messages: {
            $slice: [-(page * limit), limit]
        }
    }, {
        populate: [{
            path: "participants"
        }]
    })
    if (!chat) {
        throw new AppEror("chat not found", 404)
    }
    SuccessResponse({ res, message: "Done", data: { chat } })
}

getGroupChat = async (req: Request, res: Response, next: NextFunction) => {
    const { groupId } = req.params
    let { page, limit = 5 } = req.query as unknown as { page: number, limit: number }
    if (page < 0 || !page) page = 1
    page = page * 1 || 1
    limit = limit * 1 || 5
    const chat = await this._chatRepo.findOne({
        _id: groupId,
        participants: {
            $in: [req?.user?._id]
        },
        group: { $exists: true }
    }, undefined, {
        populate: [{
            path: "messages.createdBy"
        }]
    })

    if (!chat) {
        throw new AppEror("chat not found", 404)
    }

    let groupImageUrl: string | undefined
    if (chat.groupImage) {
        groupImageUrl = await this._s3Service.getPreSignedUrl({
            Key: chat.groupImage,
            expiresIn: 3600
        })
    }

    SuccessResponse({ res, message: "Done", data: { chat: { ...chat.toObject(), groupImage: groupImageUrl } } })
}


    createGroupChat = async (req: Request, res: Response, next: NextFunction) => {
        let { group, participants } = req.body
        const createdBy = req.user?._id as Types.ObjectId

        const dbParticipants = participants.map((participant: string) =>
            Types.ObjectId.createFromHexString(participant)
        )

        const users = await this._userRepo.find({
            filter: {
                _id: { $in: dbParticipants },
                friends: { $in: [createdBy] }
            }
        })

        if (users.length !== participants.length) {
            throw new AppEror("some users not found", 404)
        }

    const roomId = (group?.replaceAll(/\s+/g, "-") ?? "group") + "_" + uuidv4()

        let groupImage: string | undefined
        if (req?.file) {
            groupImage = await this._s3Service.uploadFile({
                path: `chat/${roomId}`,
                file: req.file as Express.Multer.File,
            })
        }

        dbParticipants.push(createdBy)

        const chat = await this._chatRepo.create({
            group,
            groupImage,
            participants: dbParticipants,
            createdBy,
            roomId,
            messages: []
        })

        if (!chat) {
            if (groupImage) {
                 await this._s3Service.deleteFile(groupImage)
            }
            throw new AppEror("chat not created", 404)
        }

        SuccessResponse({ res, message: "Done", data: { chat } })
    }

    // socket.io
    sayHi = async (data: any) => {
        console.log(data);
    }
    sendMessage = async (data: any, socket: Socket, io: Server) => {
    const { sendTo, content } = data
    const createdBy = socket.data.user._id
    const user = await this._userRepo.findOne({ filter: { _id: sendTo } });
    if (!user) throw new AppEror("user does not exist",404);
    const chat = await this._chatRepo.findOneAndUpdate({
        filter: {
            participants: { $all: [sendTo, createdBy] },
            group: { $exists: false }
        },
        update: {
            $push: {
                messages: {
                    content,
                    createdBy
                }
            }
        }
    })
    if (!chat) {
        await this._chatRepo.create({
            createdBy,
            messages: [{
                content,
                createdBy
            }],
            participants: [sendTo, createdBy]
        })
    }
    io.to(await redisService.getSockets(createdBy)).emit("successMessage", { content })
    io.to(await redisService.getSockets(sendTo)).emit("newMessage", { content, from: socket.data.user })
}

join_room = async (data: any, socket: Socket, io: Server) => {
    console.log({ data });
    const { roomId } = data

    const chat = await this._chatRepo.findOne({
        roomId,
        participants: {
            $in: [socket.data.user._id]
        },
        group: { $exists: true }
    })

    if (!chat) {
        throw new AppEror("chat not found", 404)
    }

    socket.join(chat?.roomId!)
}


sendGroupMessage = async (data: any, socket: Socket, io: Server) => {
  const { content, groupId } = data
  const createdBy = socket.data.user._id

  const chat = await this._chatRepo.findOneAndUpdate({
    filter: {
      _id: groupId,
      participants: { $all: [createdBy] },
      group: { $exists: true }
    },
    update: {
      $push: {
        messages: { content, createdBy }
      }
    }
  })

  if (!chat) {
    throw new AppEror("chat not found", 404)
  }

  io.to(await redisService.getSockets(createdBy))
    .emit("successMessage", { content })

  io.to(chat.roomId)
    .emit("newMessage", {
      content,
      from: socket.data.user,
      groupId
    })
}


}
export default new ChatService();