import { HydratedDocument, Model, PopulateOptions, ProjectionType, QueryFilter, QueryOptions, Types, UpdateQuery } from "mongoose";
import UserModel, { IUser } from "../models/user.model";
import BaseReposetories from "./base.reposetories";




class UserReposetories extends BaseReposetories<IUser> {
    constructor(protected readonly model:Model<IUser> = UserModel) {
        super(model)
    }


}

export default UserReposetories