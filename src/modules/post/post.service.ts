import { NextFunction, Request, Response } from "express";
import UserModel, { IUser } from "../../DB/models/user.model";
import { HydratedDocument, Model, Types } from "mongoose";
import UserReposetories from "../../DB/Reposetories/user.reposetories";
import { AppEror } from "../../common/utilties/global-error-handler";
import { SuccessResponse } from "../../common/utilties/response.success";
import { ProviderEnum, RoleEnum } from "../../common/enum/user.enum";
import TokenService from "../../common/Services/token.service";
import RedisService from "../../common/Services/redis.service";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import tokenService from "../../common/Services/token.service";
import { S3Service } from "../../common/Services/s3.service";
import notificationService from "../../common/Services/notification.service";
import { CreatePostDTO, updatePostDTO } from "./post.dto";
import { Store_Enum } from "../../common/enum/multer.enum";
import { randomUUID } from "crypto";
import PostReposetories from "../../DB/Reposetories/post.reposetories";
import "../../common/types/Request";
import { Availability_Enum } from "../../common/enum/post.enum";
import { AvailabilityPost } from "../../common/utilties/availabiltyPost";
import CommentReposetories from "../../DB/Reposetories/comment.reposetories";

class postService {

    private readonly _postRepo = new PostReposetories();
        private readonly _commentRepo = new CommentReposetories();
        private readonly _userRepo = new UserReposetories();
    private readonly _tokenService =  TokenService;
    private readonly _redisService =  RedisService;
    private readonly _notificationService =  notificationService;
    private readonly _s3Service = new S3Service();


    constructor() {
    }


    createPost = async (req: Request, res: Response, next: NextFunction) => {
    const { content, tags, availability, allowComment }: CreatePostDTO = req.body;
    let urls: string[] = [];
    let folderId = randomUUID();
    if (req?.files) {
      urls = await this._s3Service.uploadFiles({
        files: req.files as Express.Multer.File[],
        path: `users/${req?.user?._id}/posts/${folderId}`,
        store_type: Store_Enum.memory,
      });
    }
    const mentions = tags ? (typeof tags === 'string' ? JSON.parse(tags) : tags) : [];
    const post = await this._postRepo.create({
      attachments: urls,
      content: content!,
      createdBy: req?.user?._id!,
      tags: mentions,
      folderId,
      availability,
      allowComment
    });
    if (!post) {
      await this._s3Service.deleteFiles(urls);
      throw new AppEror("fail to create post", 400);
    }
    const fcmTokens: string[] = [];
    if (mentions?.length) {
      for (const userId of mentions) {
        const tokens = await this._redisService.getFCMs(userId);
        if (tokens?.length) {
          fcmTokens.push(...tokens);
        }
      }
    }
    if (fcmTokens?.length) {
      await this._notificationService.sendNotifications({
        tokens: fcmTokens,
        data: {
          title: `you are mention on new post`,
          body: content || "new post"
        }
      });
    }
    SuccessResponse({ res, data: post });
  }


  getPosts = async (req: Request, res: Response, next: NextFunction) => {
    

    // const posts = await this._postRepo.find({
    //     filter: {
    //         $or: [
    //             { availability: Availability_Enum.public },
    //             { availability: Availability_Enum.only_me, createdBy: req.user?._id! },
    //             { availability: Availability_Enum.friends, createdBy: { $in: [...(req.user?.friends || []), req.user?._id] } },
    //             { tags: { $in: [req.user?._id] } }
    //         ]
    //     }
    // })
 const posts = await this._postRepo.find({
  filter: {
    $or: [
      ...AvailabilityPost(req).$or,
    ]
  },
  options: {
    populate: [
      {
        path: "comments",
        match: {
          commentId: { $exists: false }
        },
        populate: [
          {
            path: "replies"
          }
        ]
      }
    ]
  }
})

    SuccessResponse({ res, data: posts })

}
  getPaginatedPosts = async (req: Request, res: Response, next: NextFunction) => {
    
     const posts = await this._postRepo.paginate({
        page: +req?.query?.page!,
        limit: +req?.query?.limit!,
        search: {
          ...AvailabilityPost(req),
            ...(req.query?.search ? {
                $or: [
                    { content: { $regex: req.query?.search, $options: "i" } }
                ]
            } : {})
        }
    })

    SuccessResponse({ res, data: posts })

}

    likePost = async (req: Request, res: Response, next: NextFunction) => {
        
        const { postId } = req.params
        const { flag } = req.query

        let updateQuery: any = {
            $addToSet: { likes: req.user?._id }
        }

        if (flag && flag === "disLike") {
            updateQuery = {
                $pull: { likes: req.user?._id }
            }
        }

        const post = await this._postRepo.findOneAndUpdate({
            filter: {
                _id: postId,
                ...AvailabilityPost(req),
            },
            update: updateQuery
        })

        if (!post) {
            throw new AppEror("post not found or not authorized", 404)
        }

        SuccessResponse({ res, data: post })
    }


        updatePost = async (req: Request, res: Response, next: NextFunction) => {
        const { postId } = req.params
        const { allowComment, availability, content, tags, removeFiles, removeTags }: updatePostDTO = req.body

        const post = await this._postRepo.findOne({
            filter: {
                _id: postId,
                createdBy: req?.user?._id!
            }
        })
        if (!post) {
            throw new AppEror("post not found or not authorized", 404) 
        }

        if (removeFiles?.length) {

            const inValidFiles = removeFiles.filter((file: string) => {
                return !post.attachments?.includes(file)
            })
            if (inValidFiles?.length) {
                throw new AppEror("some of path file you want remove not exist", 400)
            }
            await this._s3Service.deleteFiles(removeFiles)

            post.attachments = post.attachments?.filter((file: string) => {
                return !removeFiles.includes(file)
            }) as string[]
        }

        const updateTags = new Set(post?.tags?.map(id => id.toString()))

        removeTags?.forEach((tag: string) => {
            return updateTags.delete(tag)
        })

        let fcms_token: string[] = []
        if (tags?.length) {
            const mentionsTags = await this._userRepo.find({
                filter: {
                    _id: { $in: tags }
                }
            })
            if (tags.length !== mentionsTags.length) {
                throw new AppEror("someone you mentioned is not found", 404)
            }
            for (const tag of mentionsTags) {
                if (tag._id.toString() == req.user?._id.toString()) {
                    throw new AppEror("you can not mention tou your self", 400) 
                }
                updateTags.add(tag._id.toString());
                (await this._redisService.getFCMs(tag._id)).map((token) => {
                    fcms_token.push(token)
                })
            }
        }
        
        post.tags = [...updateTags].map((id: string) => new Types.ObjectId(id))

        if (req.files?.length) {
            let urls = await this._s3Service.uploadFiles({
                files: req.files as Express.Multer.File[],
                path: `users/${req?.user?._id}/posts/${post.folderId}`,
                store_type: Store_Enum.memory,
            })
            post.attachments?.push(...urls)
        }

        if (fcms_token?.length) {
            await this._notificationService.sendNotifications({
                tokens: fcms_token,
                data: {
                    title: content || "new Post",
                    body: "new post mentioned"
                }
            })
        }

        if (content) post.content = content
        if (availability) post.availability = availability
        if (allowComment) post.allowComment = allowComment

        await post.save()

        SuccessResponse({ res,data: post })
    }


}

export default new postService()