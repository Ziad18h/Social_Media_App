
import { S3Client, PutObjectCommand, ObjectCannedACL, GetObjectCommand, ListObjectsV2Command, DeleteObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import * as fs from "node:fs";
import { Store_Enum } from "../enum/multer.enum.js"; 
import { AWS_ACCESS_KEY, AWS_REGION, AWS_SECRET_ACCESS_KEY, BUCKET_NAME } from "../../config/config.js";
import { AppEror } from "../utilties/global-error-handler.js";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";


export class S3Service {

    private client: S3Client

    constructor() {
        this.client = new S3Client({
            region: AWS_REGION!,
            credentials: {
                accessKeyId: AWS_ACCESS_KEY!,
                secretAccessKey: AWS_SECRET_ACCESS_KEY!
            }
        })
    }

    async uploadFile({
        file,
        store_type = Store_Enum.memory,
        path = "General",
        ACL = ObjectCannedACL.private
    }: {
        file: Express.Multer.File,
        store_type?: Store_Enum,  
        path?: string,
        ACL?: ObjectCannedACL
    }): Promise<string> {

        const command = new PutObjectCommand({
            Bucket: BUCKET_NAME!,
            ACL: ACL!,
            Key: `social_media_app_2/${path}/${randomUUID()}__${file.originalname}`,
            Body: store_type === Store_Enum.memory ? file.buffer : fs.createReadStream(file.path),
            ContentType: file.mimetype
        })

        if (!command.input.Key) {
            throw new AppEror("fail to upload file", 500)
        }

        await this.client.send(command)

        return command.input.Key
    }

async uploadLargeFile({
  file,
  store_type = Store_Enum.disk,
  path = "General",
  ACL = ObjectCannedACL.private
}: {
  file: Express.Multer.File,
  store_type?: Store_Enum,
  path?: string,
  ACL?: ObjectCannedACL
}): Promise<string> {

  const command = new Upload({
    client: this.client,
    params: {
      Bucket: BUCKET_NAME!,
      ACL,
      Key: `social_media_app_2/${path}/${randomUUID()}__${file.originalname}`,
      Body: store_type === Store_Enum.memory ? file.buffer : fs.createReadStream(file.path),
      ContentType: file.mimetype
    }
  });

  command.on("httpUploadProgress", (progress) => {
    console.log(progress);
  });

  const result = await command.done();

  return result.Key as string;
}


   async uploadFiles({
  files,
  store_type, // Let this be optional so the sub-methods can use their own defaults
  path = "General",
  ACL = ObjectCannedACL.private,
  isLarge = false
}: {
  files: Express.Multer.File[],
  store_type?: Store_Enum,
  path?: string,
  ACL?: ObjectCannedACL,
  isLarge?: boolean
}): Promise<string[]> {

  if (!files || !Array.isArray(files)) {
    return [];
  }

  let urls: string[] = [];

  if (isLarge) {
    urls = await Promise.all(
      files.map((file) => {
        return this.uploadLargeFile({ file, store_type, path, ACL });
      })
    );
  } else {
    urls = await Promise.all(
      files.map((file) => {
        return this.uploadFile({ file, store_type, path, ACL });
      })
    );
  }

  return urls;
}

  async createPreSignedUrl({
    path,
    fileName,
    ContentType,
    expiresIn = 60
}: {
    path: string,
    fileName: string,
    ContentType: string,
    expiresIn?: number

}) {

    const Key = `social_media_app/${path}/${randomUUID()}__${fileName}`
    const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key,
        ContentType
    })

    const url = await getSignedUrl(this.client, command, { expiresIn })
    return { url, Key }

}


  async getFile(Key: string) {
    const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key
    })

    return await this.client.send(command)
}



   async getPreSignedUrl({
    Key,
    expiresIn = 60,
    download
}: {
    Key: string,
    expiresIn?: number,
    download?: string | undefined
}) {

    const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key,
        ResponseContentDisposition: download ? `attachment; filename="${Key.split("/").pop()}"` : undefined
    })

    const url = await getSignedUrl(this.client, command, { expiresIn })
    return url

}


   async getFiles(folderName: string) {
    const command = new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        Prefix: `social_media_app/${folderName}`
    })

    return await this.client.send(command)
}


    async deleteFile(Key: string) {
    const command = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key
    })

    return await this.client.send(command)
}
 async deleteFiles(Keys: string[]) {
    const keyMapped = Keys.map((k) => {
        return { Key: k }
    })
    const command = new DeleteObjectsCommand({
        Bucket: BUCKET_NAME,
        Delete: {
            Objects: keyMapped
        }
    })

    return await this.client.send(command)
}


async deleteFolder(folderName: string) {

    const data = await this.getFiles(folderName)

    const keyMapped = data?.Contents?.map((k) => {
        return k.Key
    })

    return await this.deleteFiles(keyMapped as string[])
}
   

}

