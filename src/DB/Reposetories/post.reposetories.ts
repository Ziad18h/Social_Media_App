import { HydratedDocument, Model, PopulateOptions, ProjectionType, QueryFilter, QueryOptions, Types, UpdateQuery } from "mongoose";
import BaseReposetories from "./base.reposetories";
import { IPost, PostModel } from "../models/post.model";




class PostReposetories extends BaseReposetories<IPost> {
    constructor(protected readonly model:Model<IPost> = PostModel) {
        super(model)
    }


}

export default PostReposetories