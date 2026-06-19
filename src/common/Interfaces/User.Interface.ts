import { Document } from 'mongoose';

interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  profilePicture?: string;
  friends?: any[];
  createdAt: Date;
  updatedAt: Date;
}