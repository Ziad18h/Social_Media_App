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
import { S3Service } from "./common/Services/s3.service";
import { pipeline } from "stream/promises";
import { SuccessResponse } from "./common/utilties/response.success";
import notificationService from "./common/Services/notification.service";
import { postRouter } from "./modules/post/post.controller";
import { graphqlHTTP } from "express-graphql";
import { gql_schema } from "./modules/graphql/graphql.schema";
import { Server } from "socket.io";
import { decodeToken_and_fetchUser } from "./common/middelware/authantication";
import redisService from "./common/Services/redis.service";
import SocketGateway from "./modules/realtime/socket.getway"

import {friendsRouter} from "./modules/friends/friends.controller"
import chatRouter from "./modules/chat/chat.controller";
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


app.get("/view/pre-signed/*path", async (req: Request, res: Response, next: NextFunction) => {

    const { path } = req.params as { path: string[] }
    const { download } = req.query as { download: string }
    const Key = path.join("/") as string

    const url = await new S3Service().getPreSignedUrl({ Key, download: download ? download : undefined })

    SuccessResponse({ res, data: url })

})

app.get("/delete/folder", async (req: Request, res: Response, next: NextFunction) => {

    const { folderName } = req.body as { folderName: string }

    let result = await new S3Service().deleteFolder(folderName)

    SuccessResponse({ res, data: result })

})

     app.get("/delete", async (req: Request, res: Response, next: NextFunction) => {

    const { Keys } = req.body as { Keys: string[] }

    let result = await new S3Service().deleteFiles(Keys)

    SuccessResponse({ res, data: result })

})


app.get("/getFiles", async (req: Request, res: Response, next: NextFunction) => {

    const { folderName } = req.query as { folderName: string }
    console.log({ folderName });

    let result = await new S3Service().getFiles(folderName)
    let resultMapped = result.Contents?.map((file) => {
        return { Key: file.Key }
    })
    SuccessResponse({ res, data: resultMapped })

})
   app.get("/upload/*path", async (req: Request, res: Response, next: NextFunction) => {

    const { path } = req.params as { path: string[] }
    const { download } = req.query
    const Key = path.join("/") as string

    const result = await new S3Service().getFile(Key)
    const stream = result.Body as NodeJS.ReadableStream
    res.setHeader("Content-Type", result.ContentType!)
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin")
    if (download && download === "true") {
        res.setHeader("Content-Disposition", `attachment; filename="${path.pop()}"`);
    }
    await pipeline(stream, res)
    // successResponse({ res, data: Key })

})





checkConnectionDB()
RedisService.connect()

    app.get("/", (req:Request, res:Response) => {
        res.json({ message: "🚀 Social Media API is running!" });
    });


   app.use("/auth",authRouter)
   app.use("/posts",postRouter)
   app.use("/friends", friendsRouter)
   app.use("/chat",chatRouter)
   app.use("/graphql", graphqlHTTP({ schema: gql_schema, graphiql: true }))

    app.use("{/*demo}", (req: Request, res: Response,next: NextFunction) => {
        throw new AppEror(`the url${req.url} is not found`, 404);
    })

     app.use(globalErrorHandler);

 const HttpServer = app.listen(PORT, () => {
        console.log(`✅ Server is running on http://localhost:${PORT}`);
    });

  SocketGateway.initIo(HttpServer)
}



