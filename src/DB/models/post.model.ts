import mongoose, { Schema, Types } from 'mongoose';
import { Allow_Comment_Enum, Availability_Enum } from '../../common/enum/post.enum'; // عدل المسار ده لو مختلف عندك

export interface IPost {
  content?: string;
  attachments?: string[];
  createdBy: Types.ObjectId;
  tags?: Types.ObjectId[];
  likes?: Types.ObjectId[];
  allowComment?: Allow_Comment_Enum;
  availability?: Availability_Enum;
  folderId: string;
}

const PostSchema = new mongoose.Schema<IPost>({
  content: {
    type: String,
    min: 1,
    required: function (this: any) {
      return !this.attachments?.length;
    }
  },
  attachments: [String],
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  tags: [{ type: Schema.Types.ObjectId, ref: "User" }],
  likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  allowComment: { 
    type: String, 
    enum: Object.values(Allow_Comment_Enum), 
    default: Allow_Comment_Enum.allow 
  },
  availability: { 
    type: String, 
    enum: Object.values(Availability_Enum), 
    default: Availability_Enum.public 
  },
  folderId: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strict: true,
  strictQuery: true
});

PostSchema.virtual("comments", {
  ref: "Comment",
  localField: "_id",
  foreignField: "postId"
});

export const PostModel = mongoose.model<IPost>('Post', PostSchema);