import { Router } from "express";
import commentService from "./comment.service";
import { validation } from "../../common/middelware/validation";
import * as commentValidation from "./comment.validation";
import { authentication } from "../../common/middelware/authantication";
import multerCloud from "../../common/middelware/multer.cloud";
import { Store_Enum } from "../../common/enum/multer.enum";

export const commentRouter = Router({mergeParams: true});



commentRouter.post("/",
    authentication,
    multerCloud({store_type: Store_Enum.memory}).array("attachments"),
    validation(commentValidation.createCommentSchema),
     commentService.createComment)
     
// commentRouter.post("/:commentId/replies",
//     authentication,
//     multerCloud({store_type: Store_Enum.memory}).array("attachments"),
//     validation(commentValidation.createReplySchema),
//      commentService.createReply)

  