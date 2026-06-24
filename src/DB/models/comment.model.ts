import mongoose, { Types } from "mongoose";
import { On_Model_Enum } from "../../common/enum/post.enum";

export interface IComment {
    content?: string,
    folderId: string,
    attachments?: string[],
    likes?: Types.ObjectId[],
    tags?: Types.ObjectId[],
    createdBy: Types.ObjectId,
    refId:Types.ObjectId,
    onModel:On_Model_Enum
}

const commentSchema = new mongoose.Schema<IComment>({
    content: {
        type: String, 
        min: 1, 
        required: function (this: any) {
            return !this.attachments?.length
        }
    },
    attachments: [String],
    folderId: String,
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    
    refId: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'onModel', 
        required: true
    },
    onModel: { 
        type: String, 
        enum: Object.values(On_Model_Enum),  
        required: true 
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strictQuery: true
})
commentSchema.virtual("replies", {
    ref: "Comment",
    localField: "_id",
    foreignField: "commentId"
})

const CommentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);
export default CommentModel;