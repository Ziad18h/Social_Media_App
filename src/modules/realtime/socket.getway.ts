import { Server } from "socket.io";
import { Server as HttpServer } from "http";
import { decodeToken_and_fetchUser } from "../../common/middelware/authantication";
import redisService from "../../common/Services/redis.service";
import chatGateway from "../chat/realtime/chat.gateway";

 class SocketGateway {
    public io: Server | null = null;

    initIo = async (httpServer: HttpServer) => {
        const io = new Server(httpServer, {
            cors: {
                origin: "*"
            }
        });
        this.io = io;

        io.use(async (socket, next) => {
            console.log("=== Socket.IO Connection Attempt ===");
            console.log("Handshake Auth:", socket.handshake.auth);
            console.log("Handshake Headers Auth:", socket.handshake.headers.authorization);
            
            try {
                const token = socket.handshake.auth.authorization || socket.handshake.headers.authorization;
                if (!token) {
                    console.log("❌ Connection rejected: No authorization token provided.");
                    return next(new Error("Authentication failed: Token not provided"));
                }
                
                console.log("🔄 Decoding token and fetching user...");
                const { user } = await decodeToken_and_fetchUser(token);
                console.log("✅ Token decoded. User authenticated:", user?._id);
                
                socket.data.user = user;
                next();
            } catch (error: any) {
                console.error("❌ Authentication failed with error:", error.message || error);
                next(error);
            }
        });

        io.on("connection", async (socket) => {
            await redisService.addSocket({ userId: socket.data.user._id, socketId: socket.id });

            console.log({ userSocketIds: await redisService.getSockets(socket.data.user._id) });

            await chatGateway.registerEvent(socket, io);

            socket.on("disconnect", async () => {
                await redisService.removeSocket({ userId: socket.data.user._id, socketId: socket.id });
                console.log({ userSocketIdsAfterDisconnect: await redisService.getSockets(socket.data.user._id) });
            });
        });
    };
}


export default new SocketGateway()