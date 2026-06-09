import z from "zod"
import { confirmEmailSchema, forgetPasswordSchema, resendConfirmEmailOtpSchema, resetPasswordSchema, SignInSchema, signUpSchema } from "./auth.validation"

export type ISignUpType = z.infer<typeof signUpSchema.body>
export type ISignInType = z.infer<typeof SignInSchema.body>
export type IConfirmEmailType = z.infer<typeof confirmEmailSchema.body>
export type IresendConfirmEmailOtpType = z.infer<typeof resendConfirmEmailOtpSchema.body>
export type IforgetPasswordOtpType = z.infer<typeof forgetPasswordSchema.body>
export type IresetPasswordType = z.infer<typeof resetPasswordSchema.body>