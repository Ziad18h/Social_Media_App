import { NextFunction, Request, Response } from "express";
import { HydratedDocument, Model, Types } from "mongoose";
import UserReposetories from "../../DB/Reposetories/user.reposetories";
import { AppEror } from "../../common/utilties/global-error-handler";
import { SuccessResponse } from "../../common/utilties/response.success";
import TokenService from "../../common/Services/token.service";
import RedisService from "../../common/Services/redis.service";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import tokenService from "../../common/Services/token.service";
import { S3Service } from "../../common/Services/s3.service";
import notificationService from "../../common/Services/notification.service";
import { Store_Enum } from "../../common/enum/multer.enum";
import { randomUUID } from "crypto";
import "../../common/types/Request";
import CommentReposetories from "../../DB/Reposetories/comment.reposetories";
import { CreateCommentDTO } from "./comment.dto";
import PostReposetories from "../../DB/Reposetories/post.reposetories";
import { Allow_Comment_Enum, On_Model_Enum } from "../../common/enum/post.enum";
import { AvailabilityPost } from "../../common/utilties/availabiltyPost";

class commentService {

    private readonly _commentRepo = new CommentReposetories();
        private readonly _postRepo = new PostReposetories();
        private readonly _userRepo = new UserReposetories();
    private readonly _tokenService =  TokenService;
    private readonly _redisService =  RedisService;
    private readonly _notificationService =  notificationService;
    private readonly _s3Service = new S3Service();


    constructor() {
    }


    //  createComment = async (req: Request, res: Response, next: NextFunction) => {

    //     const { content, tags }: CreateCommentDTO = req.body
    //     const { postId } = req.params

    //             const post = await this._postRepo.findOne({
    //         filter: {
    //             _id: postId,
    //             ...AvailabilityPost(req),
    //             allowComment: Allow_Comment_Enum.allow
    //         }
    //     })
        
    //     if (!post) {
    //         throw new AppEror("post not found or you are not allowed to comment on this post", 404)
    //     }

    //     let mentions: Types.ObjectId[] = []
    //     let fcmTokens: string[] = []
        
    //     if (tags?.length) {
    //         const data = await this._userRepo.find({
    //             filter: {
    //                 _id: { $in: tags }
    //             }
    //         })
    //         if (data.length !== tags.length) {
    //             throw new AppEror("some tag id are not found", 404)
    //         }
            
    //         for (const tag of data) {
    //             if (tag?._id?.toString() == req?.user?._id?.toString()) {
    //                 throw new AppEror("you can not mention your self", 400)
    //             }
    //             mentions.push(tag._id)
    //             const token = await this._redisService.getFCMs(tag._id)
    //             fcmTokens.push(...token)
    //         }
    //     }

    //     const folderId = randomUUID()
    //     let urls: string[] = []
        
    //     if (req.files?.length) {
    //         urls = await this._s3Service.uploadFiles({
    //             files: req.files as Express.Multer.File[],
    //             path: `users/${req?.user?._id}/posts/${post.folderId}/comments/${folderId}`,
    //             store_type: Store_Enum.memory,
    //         })
    //     }

    //     const Comment = await this._commentRepo.create({
    //         attachments: urls,
    //         content: content || "",
    //         createdBy: req.user?._id!,
    //         folderId,
    //         tags: mentions,
    //         postId: post._id
    //     })

    //     if (!Comment) {
    //         await this._s3Service.deleteFiles(urls)
    //         throw new AppEror("fail to create Comment", 500)
    //     }

    //     if (fcmTokens?.length) {
    //         await this._notificationService.sendNotifications({
    //             tokens: fcmTokens,
    //             data: {
    //                 title: "you have new mentions", 
    //                 body: `${Comment.content || "new mention"}`
    //             }
    //         })
    //     }

    //     SuccessResponse({ res, data: Comment })
    // }

//  createReply = async (req: Request, res: Response, next: NextFunction) => {
//   const { content, tags }: CreateCommentDTO = req.body
//   const { postId, commentId } = req.params

//  const comment = await this._commentRepo.findOne({
//     filter: {
//       _id: commentId,
//       postId: postId!,
//     },
//     options: {        
//       populate: [
//         {
//           path: "postId",
//           match: {
//             $or: [
//               ...AvailabilityPost(req).$or,
//             ],
//             allowComment: Allow_Comment_Enum.allow
//           }
//         }
//       ]
//     }
//   })

//   if (!comment?.postId) {
//     throw new AppEror("comment not found or you are not allowed to reply to this comment", 404)
//   }

//   let mentions: Types.ObjectId[] = []
//   let fcmTokens: string[] = []
  
//   if (tags?.length) {
//       const data = await this._userRepo.find({
//           filter: {
//               _id: { $in: tags }
//           }
//       })
//       if (data.length !== tags.length) {
//           throw new AppEror("some tag id are not found", 404)
//       }
      
//       for (const tag of data) {
//           if (tag?._id?.toString() == req?.user?._id?.toString()) {
//               throw new AppEror("you can not mention your self", 400)
//           }
//           mentions.push(tag._id)
//           const token = await this._redisService.getFCMs(tag._id)
//           fcmTokens.push(...token)
//       }
//   }

//   const folderId = randomUUID()
//   let urls: string[] = []
  
//   if (req.files?.length) {
//       urls = await this._s3Service.uploadFiles({
//           files: req.files as Express.Multer.File[],
//           path: `users/${req?.user?._id}/posts/${(comment.postId as any).folderId}/comments/${folderId}`,
//           store_type: Store_Enum.memory,
//       })
//   }

//   const Comment = await this._commentRepo.create({
//       attachments: urls,
//       content: content || "",
//       createdBy: req.user?._id!,
//       folderId,
//       tags: mentions,
//       postId: comment.postId._id, 
//       commentId: comment._id
//   })

//   if (!Comment) {
//       await this._s3Service.deleteFiles(urls)
//       throw new AppEror("fail to create Comment", 500)
//   }

//   if (fcmTokens?.length) {
//       await this._notificationService.sendNotifications({
//           tokens: fcmTokens,
//           data: {
//               title: "you have new mentions", 
//               body: `${Comment.content || "new mention"}`
//           }
//       })
//   }

//   SuccessResponse({ res, data: Comment })
// }

    createComment = async (req: Request, res: Response, next: NextFunction) => {
    const { content, tags, onModel }: CreateCommentDTO = req.body;
    const { postId, commentId } = req.params;

    let postFolderId = ""; 

    // Verify the post is available and allows comments
    const post = await this._postRepo.findOne({
        filter: {
            _id: postId,
            ...AvailabilityPost(req),
            allowComment: Allow_Comment_Enum.allow
        }
    });

    if (!post) {
        throw new AppEror("post not found or you are not allowed to comment on this post", 404);
    }

    postFolderId = post.folderId;     

    if (onModel === On_Model_Enum.comment) { 
        if (!commentId) {
            throw new AppEror("commentId is required to reply", 400);
        }
        const doc = await this._commentRepo.findOne({
            filter: { _id: commentId }
        });

        if (!doc) {
            throw new AppEror("comment not found", 404);
        }
    } else if (onModel === On_Model_Enum.post && commentId) {
        throw new AppEror("Invalid request parameters", 400);
    }

    let mentions: Types.ObjectId[] = [];
    let fcmTokens: string[] = [];
    
    if (tags?.length) {
        const data = await this._userRepo.find({
            filter: { _id: { $in: tags } }
        });
        if (data.length !== tags.length) {
            throw new AppEror("some tag id are not found", 404);
        }
        
        for (const tag of data) {
            if (tag?._id?.toString() == req?.user?._id?.toString()) {
                throw new AppEror("you can not mention your self", 400);
            }
            mentions.push(tag._id);
            const token = await this._redisService.getFCMs(tag._id);
            fcmTokens.push(...token);
        }
    }

    const folderId = randomUUID();
    let urls: string[] = [];
    
    if (req.files?.length) {
        urls = await this._s3Service.uploadFiles({
            files: req.files as Express.Multer.File[],
            path: `users/${req?.user?._id}/posts/${postFolderId}/comments/${folderId}`,
            store_type: Store_Enum.memory,
        });
    }

    const newComment = await this._commentRepo.create({
        attachments: urls,
        content: content || "",
        createdBy: req.user?._id!,
        folderId,
        tags: mentions,
        refId: (onModel === On_Model_Enum.post ? postId : commentId) as any,
        onModel: onModel
    });

    if (!newComment) {
        if (urls.length) await this._s3Service.deleteFiles(urls);
        throw new AppEror("fail to create Comment", 500);
    }

    if (fcmTokens?.length) {
        await this._notificationService.sendNotifications({
            tokens: fcmTokens,
            data: {
                title: "you have new mentions", 
                body: `${newComment.content || "new mention"}`
            }
        });
    }

    SuccessResponse({ res, data: newComment });
}

}

export default new commentService()