import { NextFunction, Request, Response } from "express";
import UserModel, { IUser } from "../../DB/models/user.model";
import { HydratedDocument, Model, Types } from "mongoose";
import BaseReposetories from "../../DB/Reposetories/user.reposetories";
import UserReposetories from "../../DB/Reposetories/user.reposetories";
import { encrypt } from "../../common/utilties/security/encrypt.security";
import { Compare, hash } from "../../common/utilties/security/hash";
import { accessTokenSecret_ADMIN, accessTokenSecret_USER, GOOGLE_CLIENT_ID, PREFIX_USER, REFRESH_TOKEN_SECRET_ADMIN, REFRESH_TOKEN_SECRET_USER, salt_rounds } from "../../config/config";
import { AppEror } from "../../common/utilties/global-error-handler";
import { generateOtp, sendEmail } from "../../common/email/email.service";
import { buildOtpEmail } from "../../common/email/email.template";
import { EmailEvent } from "../../common/enum/email.enum";
import { emailEventEmitter } from "../../common/email/email.events";
import { compare } from "bcrypt";
import { SuccessResponse } from "../../common/utilties/response.success";
import { ProviderEnum, RoleEnum } from "../../common/enum/user.enum";
import { randomUUID } from "node:crypto";
import TokenService from "../../common/Services/token.service";
import RedisService from "../../common/Services/redis.service";
import { IConfirmEmailType, IforgetPasswordOtpType, IresendConfirmEmailOtpType, IresetPasswordType, ISignInType, ISignUpType } from "./auth.dto";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import tokenService from "../../common/Services/token.service";
import { S3Service } from "../../common/Services/s3.service";
import notificationService from "../../common/Services/notification.service";
import ChatReposetories from "../../DB/Reposetories/chat.reposetories";



class userService {

    private readonly _userModel = new UserReposetories();
    private readonly _tokenService =  TokenService;
    private readonly _redisService =  RedisService;
    private readonly _notificationService =  notificationService;
    private readonly _s3Service = new S3Service();
    private readonly _chatRepo = new ChatReposetories();


    constructor() {
    }


signup = async (req:Request, res:Response, next:NextFunction) => {

   const { userName, email, password,age,phone,gender,address }:ISignUpType = req.body

    if(await this._userModel.findOne({filter:{email}})) {
     throw new AppEror("This Email Already Exists",409)
    }
     const otp = await generateOtp()

   emailEventEmitter.emit(EmailEvent.CONFIRM_EMAIL, async ()=> {
         await sendEmail({
  to: email,
  subject: "Confirm Your Email",
  html: buildOtpEmail({
    title: "Confirm Your Email",
    userName,
    description: "Use the verification code below to confirm your account.",
    otp,
    expiresInMinutes: 10,
  }),
});
       
await this._redisService.setValue({key: this._redisService.otp_key({email,subject:EmailEvent.CONFIRM_EMAIL}), value: hash({plaintext: `${otp}`, salt_rounds}), ttl:600})
    await this._redisService.setValue({key: this._redisService.max_otp_key(email),value:"1",ttl:600})


   })
 const user: HydratedDocument<IUser> = await this._userModel.create({
     userName,
      email,
    password:hash({plaintext:password,salt_rounds}),
       age,
       phone: phone?encrypt(phone):null,
       gender,
       address
     } as Partial<IUser>)

 SuccessResponse({ res, message: "Signup Successful", data: user });
};

confirmEmail = async (req:Request, res:Response, next:NextFunction) => {
    const { code, email }:IConfirmEmailType = req.body

    const otpValue = await this._redisService.get(this._redisService.otp_key({email}))
    if(!otpValue) {
        throw new AppEror("OTP Expired",400)
    }
    if(!Compare({plaintext:code, ciphertext:otpValue})) {
        throw new AppEror("Invalid OTP",400)
    }
    const user = await this._userModel.findOneAndUpdate({
      filter:{email,confirmed:{$exists:false},Provider:ProviderEnum.SYSTEM},
      update:{confirmed:true},
    })
    if(!user) {
        throw new AppEror("User already confirmed",409)
    }
    await this._redisService.deletkey(this._redisService.otp_key({email}))
    SuccessResponse({ res, message: "Email Confirmed Successfully", data: user });


}


    signin = async (req: Request, res: Response, next: NextFunction) => {

    const { email, password}:ISignInType = req.body

    const user = await this._userModel.findOne({ filter:
         { 
            email,
             Provider:ProviderEnum.SYSTEM,
                confirmed:{$exists:true}
         }
        })
       if(!user) {
        throw new AppEror("User does not exist",404)
       }
       if(!Compare({plaintext:password, ciphertext:user.password})) {
        throw new AppEror("Invalid Email or Password",400)
       }

    const uuid = randomUUID()

      const access_Token = this._tokenService.GenToken({
        payload:{id:user._id,email:user.email},
        secret_key:  user.role === RoleEnum.USER ? accessTokenSecret_USER! : accessTokenSecret_ADMIN!,
        options:{
            expiresIn:"1y",
                jwtid:uuid
        }
      })

      const refresh_Token = this._tokenService.GenToken({
        payload:{id:user._id,email:user.email},
        secret_key:user.role === RoleEnum.USER ? REFRESH_TOKEN_SECRET_USER! : REFRESH_TOKEN_SECRET_ADMIN!,
        options:{
            expiresIn:"7d",
                jwtid:uuid
        }
      })
//       if (fcm) {
//   await this._redisService.addFCM({ userId: user._id, FCMToken: fcm })
//   const tokens = await this._redisService.getFCMs(user._id)

//   await this._notificationService.sendNotifications({
//     tokens, data: {
//       title: `hi ${user.firstName}`,
//       body: `new login at ${new Date()}`
//     }
//   })
// }

        SuccessResponse({ res, message: "Done", data: { access_Token, refresh_Token } });

    }

resendConfirmEmailOtp = async (req: Request, res: Response, next: NextFunction) => {
    const { email }: IresendConfirmEmailOtpType = req.body;
    const user = await this._userModel.findOne({ 
     filter: {
        email,
        Provider: ProviderEnum.SYSTEM
      }
    });
    if (!user) {
        throw new AppEror("User not found", 404);
    }
    if (user.confirmed) {
        throw new AppEror("Email is already confirmed", 400);
    }
    const cooldownKey = `cooldown:${email}`;
    const isCooldownActive = await this._redisService.get(cooldownKey);
    if (isCooldownActive) {
        throw new AppEror("Please wait 1 minute before requesting a new OTP", 429);
    }
    const rawOtp = generateOtp().toString();
    
    const hashedOtp = hash({ plaintext: rawOtp });
    const otpKey = this._redisService.otp_key({ email });
    await this._redisService.setValue({
        key: otpKey,
        value: hashedOtp,
        ttl: 300 
    });
    await this._redisService.setValue({
        key: cooldownKey,
        value: "active",
        ttl: 60 
    });
    await sendEmail({
        to: email,
        subject: "Confirm your email - New OTP",
        html: buildOtpEmail({
            title: "Confirm Your Email",
            description: "Use the verification code below to confirm your account.",
           otp:Number(rawOtp),
            expiresInMinutes: 10,
        }), 
    });

    SuccessResponse({ 
        res, 
        message: "A new OTP has been sent to your email successfully", 
        data: null 
    });
}


  forgetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email }:IforgetPasswordOtpType = req.body
    const user = await this._userModel.findOne({
        filter: { email, confirmed: { $exists: true }, Provider: ProviderEnum.SYSTEM }
    })
    if (!user) {
        throw new Error("user does not exist or already confirmed")
    }

    const otp = generateOtp();

    const hashedOtp = hash({ plaintext: otp.toString() });   
    await this._redisService.setValue({
        key: this._redisService.otp_key({ email, subject: EmailEvent.FORGOT_PASSWORD }),
        value: hashedOtp,
        ttl: 600   
    });
    

    await sendEmail({ 
        to: email, 
        subject: "Forgot Password Verification Code",
        html: buildOtpEmail({
            title: "Confirm Your Email",
            description: "Use the verification code below to confirm your account.",
            otp: otp,
            expiresInMinutes: 10,
        }), 
    })
    SuccessResponse({ res })
}


  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email, code, password }: IresetPasswordType = req.body
    
    const otpValue = await this._redisService.get(
        this._redisService.otp_key({ email, subject: EmailEvent.FORGOT_PASSWORD })
    )
    
    if (!otpValue) {
        throw new Error("otp expire")
    }
    if (!Compare({ plaintext: code, ciphertext: otpValue })) {
        throw new Error("inValid otp")
    }
    
    const user = await this._userModel.findOneAndUpdate({
        filter: { email, confirmed: true, Provider: ProviderEnum.SYSTEM },
        update: {
            password: hash({ plaintext: password }),
            changeCredential: new Date()
        }
    })
    if (!user) { 
        throw new Error("user not exist or already confirmed") 
    }
    
    await this._redisService.deletkey(
        this._redisService.otp_key({ email, subject: EmailEvent.FORGOT_PASSWORD })
    )
    
    SuccessResponse({ res })
}
    
signUpWthGmail = async (req: Request, res: Response, next: NextFunction) => {
    const { idToken } = req.body; 
    const client = new OAuth2Client();

    const ticket = await client.verifyIdToken({
        idToken,
        audience: GOOGLE_CLIENT_ID!,
    });

    const payload = ticket.getPayload();
    console.log(payload, "payload");

    const { email, email_verified, name, picture } = payload as TokenPayload

    let user = await this._userModel.findOne({ filter: { email: email! } })

    if (!user) {
        user = await this._userModel.create({
            email: email!,
            confirmed: email_verified!,
            userName: name!,
            Provider: ProviderEnum.GOOGLE
        })
    }

    // login
    const access_token = tokenService.GenToken({
        payload: {
            id: user._id, email: user.email
        },
        secret_key: user.role == RoleEnum.USER ? accessTokenSecret_USER! : accessTokenSecret_ADMIN!,
        options: {
            expiresIn: "1day",
        }
    })

    SuccessResponse({ res, status: 201, message: "success", data: { access_token } })
}
   

 getProfile = async (req: Request, res: Response, next: NextFunction) => {
    const user = await this._userModel.findOne({
        filter: { _id: req.user?._id as Types.ObjectId },
        options: {
            populate: [{
                path: "friends"
            }]
        }
    })
    const groups = await this._chatRepo.find({
        filter: {
            participants: { $in: [req?.user?._id] },
            group: {$exists: true}
        }
    })
    console.log("groups =>", groups, "userId =>", req?.user?._id)
    SuccessResponse({ res, message: "Done", data: { user, groups } })
}
    
    uploadFile = async (req: Request, res: Response, next: NextFunction) => {
        const Key = await this._s3Service.uploadFile({
            file: req.file!,
            path:"users"
        })
     
        SuccessResponse({ res,data:Key});
    }
    uploadLargeFile = async (req: Request, res: Response, next: NextFunction) => {
        const Key = await this._s3Service.uploadLargeFile({
            file: req.file!,
            path:"users/Large"
        })
     

        SuccessResponse({ res,data:Key});
    }
    uploadFiles = async (req: Request, res: Response, next: NextFunction) => {
        const urls = await this._s3Service.uploadFiles({
            files: req.files as Express.Multer.File[],
            path:"users/Multiple"
        })
     

        SuccessResponse({ res,data:urls});
    }

      uploadWithSignedUrl = async (req: Request, res: Response, next: NextFunction) => {
  
  const { ContentType, fileName } = req.body

  const { url, Key } = await this._s3Service.createPreSignedUrl({
    fileName,
    ContentType,
    path: `users/${req.user?._id}`,
  })

  await this._userModel.findOneAndUpdate({
    filter: { _id: req.user?._id },
    update: { profilePicture: Key }
  })
  SuccessResponse({ res, data: { Key, url } })
}
         


    // ======================== graphql ========================

       getUsers = async (currentUserId?: Types.ObjectId) => {
        const filter = currentUserId ? { _id: { $ne: currentUserId } } : {};
        return await UserModel.find(filter)
    }
    getUser = async (userId: Types.ObjectId) => {
        return await UserModel.findById(userId)
    }


}

export default new userService()