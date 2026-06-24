import { NextFunction,Request,Response } from "express";
import {  accessTokenSecret_ADMIN, accessTokenSecret_USER, PREFIX_ADMIN, PREFIX_USER } from "../../../config/config";
import { JwtPayload } from "jsonwebtoken";
import tokenService from "../../../common/Services/token.service";
import UserReposetories from "../../../DB/Reposetories/user.reposetories";
import { AppEror } from "../../../common/utilties/global-error-handler";
const  userModel= new UserReposetories()


export const authentication_gql = async (authorization: string) => {
    if (!authorization) {
        throw new AppEror("token not found", 404);
    }

    const [prefix, token] = authorization.trim().split(/\s+/)

    let ACCESS_SECRET_KEY = '';
    if (prefix === PREFIX_USER) {
        ACCESS_SECRET_KEY = accessTokenSecret_USER!
    } else if (prefix === PREFIX_ADMIN) {
        ACCESS_SECRET_KEY = accessTokenSecret_ADMIN!
    } else {
        throw new AppEror("inValid prefix ", 401)
    }

    if (!token) {
        throw new AppEror("token not exist", 404)
    }

    const decoded = tokenService.VerfiyToken({ token, secret_key: ACCESS_SECRET_KEY! }) as any

    if (!decoded?.id) {
        throw new AppEror("inValid token payload",400);
    }

    const userRepo = new UserReposetories()
    const user = await userRepo.findOne({ filter: { _id: decoded.id } })
    if (!user) {
        throw new AppEror("user not exist", 400 );
    }

    return { user, decoded }
}