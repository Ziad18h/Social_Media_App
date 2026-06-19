import { HydratedDocument, Model, PopulateOptions, ProjectionType, QueryFilter, QueryOptions, Types, UpdateQuery } from "mongoose";
import BaseReposetories from "./base.reposetories";
import CommentModel, { IComment } from "../models/comment.model";




class CommentReposetories extends BaseReposetories<IComment> {
    constructor(protected readonly model:Model<IComment> = CommentModel) {
        super(model)
    }


}

export default CommentReposetories