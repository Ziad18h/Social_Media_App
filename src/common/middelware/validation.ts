import {Response,Request,NextFunction}  from 'express';
import {ZodType} from 'zod';
import { AppEror } from '../utilties/global-error-handler';



type reqType = keyof Request

type shcemaType = Partial<Record<reqType,ZodType>>


export const validation = (schema:shcemaType) => {
    return (req:Request,res:Response,next:NextFunction) => {
    const validationError =[]
    for(const key of Object.keys(schema) as reqType[]){
       if(!schema[key])continue
       if(req?.file){
         req.body.attachment = req.file
       }
       if(req?.files){
         req.body.attachments = req.files
       }
       
       const result = schema[key]?.safeParse(req[key])
       if(!result?.success){
        validationError.push(result.error.message)
       }
    }
    if(validationError.length > 0){
      throw new AppEror(JSON.parse(validationError as unknown as string),400)
        }
        next()
        }
}