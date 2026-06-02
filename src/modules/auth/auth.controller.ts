import { Router } from "express";
import userService from "./auth.service";
import { validation } from "../../common/middelware/validation";
import * as userValidation from "./auth.validation";
import { authentication } from "../../common/middelware/authantication";

export const authRouter = Router()

authRouter.post("/signUp",validation(userValidation.signUpSchema), userService.signup)
authRouter.post("/signIn", userService.signin)
authRouter.get("/getProfile", authentication, userService.getProfile)
authRouter.post("/confirm-email", validation(userValidation.confirmEmailSchema), userService.confirmEmail)


