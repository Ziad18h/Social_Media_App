import { Router, Request, Response, NextFunction } from "express";
import friendsService from "./friends.service";
import { authentication } from "../../common/middelware/authantication";
import { SuccessResponse } from "../../common/utilties/response.success";

export const friendsRouter = Router();

// 1. إرسال طلب صداقة
friendsRouter.post("/request/:receiverId", authentication, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const senderId = req.user._id.toString();
        const receiverId = req.params.receiverId as string;
        const request = await friendsService.sendRequest(senderId, receiverId);
        SuccessResponse({
            res,
            status: 201,
            message: "تم إرسال طلب الصداقة بنجاح",
            data: request
        });
    } catch (error) {
        next(error);
    }
});

// 2. قبول طلب صداقة
friendsRouter.put("/accept/:requestId", authentication, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const receiverId = req.user._id.toString();
        const requestId = req.params.requestId as string;
        const request = await friendsService.acceptRequest(receiverId, requestId);
        SuccessResponse({
            res,
            status: 200,
            message: "تم قبول طلب الصداقة بنجاح",
            data: request
        });
    } catch (error) {
        next(error);
    }
});

// 3. رفض طلب صداقة
friendsRouter.put("/reject/:requestId", authentication, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const receiverId = req.user._id.toString();
        const requestId = req.params.requestId as string;
        const request = await friendsService.rejectRequest(receiverId, requestId);
        SuccessResponse({
            res,
            status: 200,
            message: "تم رفض طلب الصداقة",
            data: request
        });
    } catch (error) {
        next(error);
    }
});

// 4. حذف صديق
friendsRouter.delete("/remove/:friendId", authentication, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user._id.toString();
        const friendId = req.params.friendId as string;
        const result = await friendsService.removeFriend(userId, friendId);
        SuccessResponse({
            res,
            status: 200,
            message: result.message
        });
    } catch (error) {
        next(error);
    }
});

// 5. عرض قائمة الأصدقاء
friendsRouter.get("/", authentication, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user._id.toString();
        const friends = await friendsService.listFriends(userId);
        SuccessResponse({
            res,
            status: 200,
            message: "تم جلب قائمة الأصدقاء بنجاح",
            data: friends
        });
    } catch (error) {
        next(error);
    }
});

// 6. عرض طلبات الصداقة المعلقة الواردة
friendsRouter.get("/pending", authentication, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user._id.toString();
        const requests = await friendsService.listPendingRequests(userId);
        SuccessResponse({
            res,
            status: 200,
            message: "تم جلب طلبات الصداقة المعلقة بنجاح",
            data: requests
        });
    } catch (error) {
        next(error);
    }
});
