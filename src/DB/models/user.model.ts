import mongoose, { Document, Schema, Types } from 'mongoose';
import {GenderEnum, ProviderEnum, RoleEnum} from '../../common/enum/user.enum';
 export interface IUser {
  _id:Types.ObjectId;
  userName?: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  age?: number;
  gender?: string;
  address?: string;
  role:string;
  Provider?:string;
  confirmed?:boolean;
  profilePicture?: string;
  friends?: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: function (): boolean {
      return this.Provider === ProviderEnum.SYSTEM? true : false;
    }
      
     }, 
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: function (): boolean {
      return this.Provider === ProviderEnum.SYSTEM? true : false;
    } },
    age: { type: Number, required: function (): boolean {
      return this.Provider === ProviderEnum.SYSTEM? true : false;
    } },
    gender: { type: String, enum: GenderEnum, default: GenderEnum.MALE },
    role: { type: String, enum: RoleEnum, default: RoleEnum.USER },
      address: { type: String},
      confirmed: Boolean,
      profilePicture: String,
      friends: [{ type: Schema.Types.ObjectId, ref: 'User' }],
      Provider: { type: String, enum: ProviderEnum, default: ProviderEnum.SYSTEM },

  },
  { 
    timestamps: true,
    toJSON: 
    {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
   }
);

userSchema.virtual("userName")
  .get(function () {
    return `${this.firstName} ${this.lastName}`;
  })
  .set(function (value) {
    const [firstName, ...rest] = value.split(" ");
    this.set({ firstName, lastName: rest.join(" ") });
  });

const UserModel =
  mongoose.models.User || mongoose.model<IUser>('User', userSchema);

export default UserModel;
