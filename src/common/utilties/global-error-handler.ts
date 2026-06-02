import {Request, Response,NextFunction} from 'express';


export class AppEror extends Error{

constructor(public message:any,public statusCode:number){
    super(message);
    this.message = message;
    this.statusCode = statusCode;
}
}



export const globalErrorHandler = (err:AppEror,req: Request,res:Response,next:NextFunction) => {
const status = err.statusCode as number || 500;
res.status(status).json({
     message: err.message,
     status,
   stack: err.stack,

})
}
