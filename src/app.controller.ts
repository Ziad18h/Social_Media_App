import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Request, Response,NextFunction } from "express";
import { checkConnectionDB } from "./DB/ConnectDB";
import { AppEror, globalErrorHandler } from "./common/utilties/global-error-handler";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { authRouter } from "./modules/auth/auth.controller";
import RedisService from "./common/Services/redis.service";


export const bootstrap = () => {
const limiter = rateLimit({
windowMs: 15 * 60 * 1000, 
max: 200, 
message: "Too many requests from this IP, please try again after 15 minutes",
handler: (req: Request, res: Response) => {
throw new AppEror("Too many requests from this IP, please try again after 15 minutes", 429);
},
legacyHeaders: false,
})
    dotenv.config();
    const app = express();
    const PORT = process.env.PORT || 5000;

    app.use(cors(),helmet(),limiter);
    app.use(express.json());

checkConnectionDB()
RedisService.connect()

    app.get("/", (req:Request, res:Response) => {
        res.json({ message: "🚀 Social Media API is running!" });
    });


   app.use("/auth",authRouter)

    app.use("{/*demo}", (req: Request, res: Response,next: NextFunction) => {
        throw new AppEror(`the url${req.url} is not found`, 404);
    })

     app.use(globalErrorHandler);

    app.listen(PORT, () => {
        console.log(`✅ Server is running on http://localhost:${PORT}`);
    });
}

