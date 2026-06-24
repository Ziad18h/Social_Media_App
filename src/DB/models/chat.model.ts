import mongoose, { Schema, Types } from 'mongoose';

interface IMessage {
    createdBy: Types.ObjectId;
    content: string;
}

export interface IChat {
    // ovo
    createdBy: Types.ObjectId;
    participants: Types.ObjectId[];
    messages: IMessage[];
    // ovm
    group?: string;
    groupImage?: string;
    roomId: string;
}

const messageSchema = new mongoose.Schema<IMessage>({
    content: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strictQuery: true
});

const ChatSchema = new mongoose.Schema<IChat>({
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    messages: [messageSchema],
    
    group: String,
    groupImage: String,
    roomId: String,
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strictQuery: true
});

export const ChatModel = mongoose.model<IChat>('Chat', ChatSchema);
