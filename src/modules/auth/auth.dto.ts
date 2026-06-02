import z from "zod"
import { confirmEmailSchema, SignInSchema, signUpSchema } from "./auth.validation"

export type ISignUpType = z.infer<typeof signUpSchema.body>
export type ISignInType = z.infer<typeof SignInSchema.body>
export type IConfirmEmailType = z.infer<typeof confirmEmailSchema.body>