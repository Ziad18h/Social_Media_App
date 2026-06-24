import { Types } from "mongoose";
import { createClient } from "redis";
import { EmailEvent } from "../enum/email.enum";




class RedisService {

    private readonly client: ReturnType<typeof createClient>;

    constructor() {
        this.client = createClient({
            url: process.env.REDIS_URL
        });
        this.handleEvent();
    }


     handleEvent(){
        this.client.on("error", (err) => console.error("Redis Client Error", err));
     }

    async connect() {
        this.client.connect()
        console.log("Connected to Redis");
    }


      revoked_key = ({userId,jti}:{userId:Types.ObjectId,jti:string}) => {
      return  `revoke_token::${userId}::${jti}`
    }
    
      get_key = (userId:Types.ObjectId) => {
      return  `revoke_token::${userId}`
    }
      otp_key = ({email, subject = EmailEvent.CONFIRM_EMAIL}: { email: string; subject?: (typeof EmailEvent)[keyof typeof EmailEvent] }) => {
        return `otp::${email}::${subject}`
    }
    
      max_otp_key = (email:string) => {
        return `${this.otp_key({email})}::max`
    }
      blocked_otp_key = (email:string) => {
        return `${this.otp_key({email})}::blocked`
    }
    
    
      setValue = async({key,value,ttl}: { key: string; value: string | object; ttl?: number }) => {
        try {
            const data = typeof value == "string" ? value : JSON.stringify(value)
            return ttl? await this.client!.set(key,data,{EX:ttl}): await this.client!.set(key,data)
        } catch (error) {
            console.log("Falid to Set Operation");
            
        }
    }
    
      update = async({key,value,ttl}: { key: string; value: string | object; ttl?: number }) => {
        try {
            if (!await this.client!.exists(key)) return 0
            return await this.setValue({key,value,ttl})
        } catch (error) {
            console.log("Falid to update Operation");
        }
    }
      get = async(key: string) => {
        try {
            try {
                return JSON.parse(await this.client!.get(key) as string)
            } catch (error) {
                return await this.client!.get(key)
            }
        } catch (error) {
            console.log("Falid to get Operation");
        }
    }
    
    
      ttl = async (key: string) => {
    try {
        return await this.client!.ttl(key)
    } catch (error) {
        console.log("faild to get ttl ");
    }
    }
      exists = async (key: string) => {
    try {
        return await this.client!.exists(key)
    } catch (error) {
        console.log("faild to get exists ");
    }
    }
      expire = async ({key,ttl}: { key: string; ttl: number }) => {
    try {
        return await this.client!.expire(key,ttl)
    } catch (error) {
        console.log("faild to get expire ");
    }
    }

     deletkey = async (key: string) => {
    try {
        if (!key.length) return 0
            return await this.client.del(key)
    } catch (error) {
        console.log("faild to get deletkey ");
    }
    }

      keys = async (pattern: string) => {
    try {
        if (!pattern.length) return 0
            return await this.client.del(`${pattern}*`)
    } catch (error) {
        console.log("faild to get keys ");
    }
     

}


  key(userId: Types.ObjectId) {
    return `user:FCM:${userId}`;
  }

  async addFCM({ userId, FCMToken }: { userId: Types.ObjectId; FCMToken: string }) {
    return await this.client.sAdd(this.key(userId), FCMToken);
  }

  async removeFCM({ userId, FCMToken }: { userId: Types.ObjectId; FCMToken: string }) {
    return await this.client.sRem(this.key(userId), FCMToken);
  }

  async getFCMs(userId: Types.ObjectId) {
    return await this.client.sMembers(this.key(userId));
  }

  async hasFCMs(userId: Types.ObjectId) {
    return await this.client.sCard(this.key(userId));
  }

  async removeFCMUser(userId: Types.ObjectId) {
    return await this.client.del(this.key(userId));
  }


  socketKey(userId: Types.ObjectId) {
  return `user:Socket:${userId}`;
}

async addSocket({
  userId,
  socketId,
}: {
  userId: Types.ObjectId;
  socketId: string;
}) {
  return await this.client.sAdd(
    this.socketKey(userId),
    socketId
  );
}

async removeSocket({
  userId,
  socketId,
}: {
  userId: Types.ObjectId;
  socketId: string;
}) {
  return await this.client.sRem(
    this.socketKey(userId),
    socketId
  );
}

async getSockets(userId: Types.ObjectId) {
  return await this.client.sMembers(
    this.socketKey(userId)
  );
}

async hasSockets(userId: Types.ObjectId) {
  return await this.client.sCard(
    this.socketKey(userId)
  );
}

async removeSocketUser(userId: Types.ObjectId) {
  return await this.client.del(
    this.socketKey(userId)
  );
}
 
}

export default new RedisService()