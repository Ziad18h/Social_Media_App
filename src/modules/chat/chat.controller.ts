import { Router } from "express";
import ChatService from "./chat.service"
import { authentication } from "../../common/middelware/authantication";
import multerCloud from "../../common/middelware/multer.cloud";
import { validation } from "../../common/middelware/validation";
import * as chatValidation from "./chat.validation";

const chatRouter = Router({mergeParams:true})

chatRouter.get("/", ChatService.getChat)
chatRouter.get("/group/:groupId", authentication, ChatService.getGroupChat)
chatRouter.post("/group", authentication, multerCloud().single("groupImage"), validation(chatValidation.createGroupChatSchema), ChatService.createGroupChat)



export default chatRouter