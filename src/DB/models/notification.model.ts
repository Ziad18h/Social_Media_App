import mongoose, { Schema, Types } from 'mongoose';

export interface INotification {
  recipient: Types.ObjectId;
  sender: Types.ObjectId;
  type: 'friend_request' | 'accept_request';
  content: string;
  isRead: boolean;
}

const notificationSchema = new Schema<INotification>({
  recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { 
    type: String, 
    enum: ['friend_request', 'accept_request'], 
    required: true 
  },
  content: { type: String, required: true },
  isRead: { type: Boolean, default: false }
}, { 
  timestamps: true 
});

export const NotificationModel = mongoose.model<INotification>('Notification', notificationSchema);
