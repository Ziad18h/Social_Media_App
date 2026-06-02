import nodemailer from "nodemailer";
import Mail from "nodemailer/lib/mailer";
import { emailPass, emailUser } from "../../config/config";


export const sendEmail = async (mailOptions:Mail.Options) => {
  const transporter = nodemailer.createTransport({
       service: 'gmail',

       auth:{
        user: emailUser,
        pass:emailPass
       },
});

const info = await transporter.sendMail({
    from: emailUser,
    ...mailOptions
})

console.log(`Email sent successfully to ${info.messageId}`);
return info.accepted.length? true: false
}

export const generateOtp  = () => {
return Math.floor(Math.random()* 900000+100000)
}