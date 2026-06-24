import z from 'zod';
import { GenderEnum, RoleEnum } from '../../common/enum/user.enum';



export const getUser = {
  body: z.strictObject({
    token: z.string()
  })
}

export const SignInSchema = {
  body: z.object({
  email: 
  z.string()
  .email('Invalid email address'),
  password: 
  z.string()
  .min(6, 'Password must be at least 6 characters long')
  .max(20, 'Password must be at most 20 characters long'),
  // fcm:
  // z.string()
})
};
export const signUpSchema = {
  body: SignInSchema.body.safeExtend({
  userName: 
  z.string()
  .min(3, 'UserName must be at least 3 characters long'),
  cpassword:
  z.string()
  .min(6, 'Confirm Password must be at least 6 characters long')
  .max(20, 'Confirm Password must be at most 20 characters long'),
  age:
  z.number()
  .min(18, 'Age must be at least 18')
  .max(100, 'Age must be at most 100').optional(),
  phone:
  z.string()
  .regex(/^\d{11}$/, 'Phone number must be 11 digits').optional(),   

  gender:
  z.enum(GenderEnum, 'Gender must be either male, female, or other').optional(),
  address:
  z.string()
  .min(10, 'Address must be at least 10 characters long')
  .max(100, 'Address must be at most 100 characters long').optional(),
  role:
  z.enum(RoleEnum, 'Role must be either user or admin')
  .optional(),
  fcm: z.string()
})
};
// .refine((data)=> {
//      data.password == data.cpassword
// }, {
//   error: "Your password and confirm password do not match",
//   path: ["cpassword"]
// })




export const confirmEmailSchema = {
  body: z.object({
  code: z.string(),
  email: z.string()
  .email('Invalid email address')
})
}

export const resendConfirmEmailOtpSchema = {
  body: z.object({
  email: z.string()
  .email('Invalid email address')
})
}

export const forgetPasswordSchema = {
  body: z.object({
  email: z.string()
  .email('Invalid email address')
})
}
export const resetPasswordSchema = {
  body: z.object({
  email: z.string()
  .email('Invalid email address'),
  code: z.string(),
  password: z.string()
  .min(6, 'Password must be at least 6 characters long')
  .max(20, 'Password must be at most 20 characters long'),
})
}





