import { NextFunction, Request, Response } from "express";
import UserModel, { IUser } from "../../DB/models/user.model";
import { HydratedDocument, Model } from "mongoose";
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
import { CreatePostDTO } from "./post.dto";
import { Store_Enum } from "../../common/enum/multer.enum";
import { randomUUID } from "crypto";
import PostReposetories from "../../DB/Reposetories/post.reposetories";
import "../../common/types/Request";


class postService {

    private readonly _postRepo = new PostReposetories();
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



}

export default new postService()