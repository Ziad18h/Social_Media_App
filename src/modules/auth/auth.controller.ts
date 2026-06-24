import { Router } from "express";
import userService from "./auth.service";
import { validation } from "../../common/middelware/validation";
import * as userValidation from "./auth.validation";
import { authentication } from "../../common/middelware/authantication";
import multerCloud from "../../common/middelware/multer.cloud";
import { Store_Enum } from "../../common/enum/multer.enum";
import chatRouter from "../chat/chat.controller"
export const authRouter = Router()

authRouter.use("/:userId/chat",chatRouter)


authRouter.post("/signUp",validation(userValidation.signUpSchema), userService.signup)
authRouter.post("/signup/gmail", userService.signUpWthGmail)
authRouter.post("/signIn", userService.signin)
authRouter.get("/getProfile", authentication, userService.getProfile)
authRouter.patch("/confirm-email", validation(userValidation.confirmEmailSchema), userService.confirmEmail)
authRouter.post("/forget-password", validation(userValidation.forgetPasswordSchema), userService.forgetPassword)
authRouter.post("/reset-password", validation(userValidation.resetPasswordSchema), userService.resetPassword)
authRouter.patch("/resend-confirm-email-otp", validation(userValidation.resendConfirmEmailOtpSchema), userService.resendConfirmEmailOtp)
authRouter.post("/upload-file",multerCloud().single("attachment"), userService.uploadFile)
authRouter.post("/upload-large-file",multerCloud({store_type: Store_Enum.disk}).single("attachment"), userService.uploadLargeFile)
authRouter.post("/upload-files",multerCloud({store_type: Store_Enum.memory}).array("attachments"), userService.uploadFiles)
authRouter.post("/upload-with-signed-url", authentication, userService.uploadWithSignedUrl)


