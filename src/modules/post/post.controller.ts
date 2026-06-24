import { Router } from "express";
import postService from "./post.service";
import { validation } from "../../common/middelware/validation";
import * as postValidation from "./post.validation";
import { authentication } from "../../common/middelware/authantication";
import multerCloud from "../../common/middelware/multer.cloud";
import { Store_Enum } from "../../common/enum/multer.enum";
import { commentRouter } from "../comment/comment.controller";

export const postRouter = Router()

postRouter.use("/:postId/comments{/:commentId/replies}", commentRouter)

postRouter.post("/create-post",
    authentication,
    multerCloud({store_type: Store_Enum.memory}).array("attachments"),
    validation(postValidation.createPostSchema),
     postService.createPost)

postRouter.put("/update/:postId",
    authentication,
    multerCloud({store_type: Store_Enum.memory}).array("attachments"),
    validation(postValidation.updatePostSchema),
     postService.updatePost)

postRouter.get("/get-posts",
    authentication,
    postService.getPosts) 

postRouter.get("/get-paginated-posts",
    authentication,
    postService.getPaginatedPosts)

postRouter.patch("/:postId",
    authentication,
        validation(postValidation.likePostSchema),
    postService.likePost)

  