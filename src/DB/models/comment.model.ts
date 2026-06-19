import mongoose, { Types } from "mongoose";

export interface IComment {
    content?: string,
    folderId: string,
    attachments?: string[],
    likes?: Types.ObjectId[],
    tags?: Types.ObjectId[],
    createdBy: Types.ObjectId,
    postId: Types.ObjectId,
}

const commentSchema = new mongoose.Schema<IComment>({
    content: {
        type: String, 
        min: 1, 
        required: function (this) {
            return !this.attachments?.length
        }
    },
    attachments: [String],
    folderId: String,
    likes: [{ type: Types.ObjectId, ref: "User" }],
    tags: [{ type: Types.ObjectId, ref: "User" }],
    createdBy: { type: Types.ObjectId, ref: "User", required: true },
    postId: { type: Types.ObjectId, ref: "Post", required: true },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strictQuery: true
})

const CommentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);
export default CommentModel;