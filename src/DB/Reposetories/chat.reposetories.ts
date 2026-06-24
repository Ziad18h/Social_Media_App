import { HydratedDocument, Model, PopulateOptions, ProjectionType, QueryFilter, QueryOptions, Types, UpdateQuery } from "mongoose";
import BaseReposetories from "./base.reposetories";
import { ChatModel, IChat } from "../models/chat.model";




class ChatReposetories extends BaseReposetories<IChat> {
    constructor(protected readonly model:Model<IChat> = ChatModel) {
        super(model)
    }

    async findOne(filter: QueryFilter<IChat>, projection?: ProjectionType<IChat>, options?: QueryOptions<IChat>): Promise<HydratedDocument<IChat> | null> {
        return this.model.findOne(filter, projection)
            .populate(options?.populate as PopulateOptions | PopulateOptions[])
            .exec()
    }

}

export default ChatReposetories