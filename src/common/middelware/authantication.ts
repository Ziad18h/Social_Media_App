import { NextFunction,Request,Response } from "express";
import { AppEror } from "../utilties/global-error-handler";
import redisService from "../Services/redis.service";
import UserReposetories from "../../DB/Reposetories/user.reposetories";
import tokenService from "../Services/token.service";
import {  accessTokenSecret_ADMIN, accessTokenSecret_USER, PREFIX_ADMIN, PREFIX_USER } from "../../config/config";
import { JwtPayload } from "jsonwebtoken";
const  userModel= new UserReposetories()


export const decodeToken_and_fetchUser = async (authorization: string) => {
    if (!authorization) {
        throw new AppEror("token not found", 404);
    }
    const [prefix, token]: string[] = authorization.trim().split(/\s+/);
    if (!token) {
        throw new AppEror("token not found", 404);
    }
    let ACCESS_SECERT_KEY = "";
    if (prefix === PREFIX_USER) {
        ACCESS_SECERT_KEY = accessTokenSecret_USER!;
    } else if (prefix === PREFIX_ADMIN) {
        ACCESS_SECERT_KEY = accessTokenSecret_ADMIN!;
    } else {
        throw new AppEror("inValid token prefix", 401);
    }
    const decoded = tokenService.VerfiyToken({ token, secret_key: ACCESS_SECERT_KEY }) as any;
    if (!decoded?.id) {
        throw new AppEror("inValid token payload", 401);
    }
    const user = await userModel.findOne({ filter: { _id: decoded.id } });
    if (!user) {
        throw new AppEror("user not exist", 400);
    }
    if (!user?.confirmed) {
        throw new AppEror("user not confirmed yest", 400);
    }
    // if (user?.changeCredential?.getTime() > decoded.iat * 1000) {
    //     throw new AppError("token expired");
    // }
    const revokeToken = await redisService.get(
        redisService.revoked_key({ userId: decoded.id, jti: decoded.jti } as any)
    );
    if (revokeToken) {
        throw new AppEror("inValid token revoked", 401);
    }
    return { user, decoded };
};
export const authentication = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { authorization } = req.headers;
        const { user, decoded } = await decodeToken_and_fetchUser(authorization!);
        (req as any).user = user;
        (req as any).decoded = decoded as JwtPayload;
        next();
    } catch (error) {
        next(error); 
    }
};

