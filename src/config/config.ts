import dotenv from 'dotenv';

dotenv.config();

export const PORT = process.env.PORT || 3000;
export const NODE_ENV = process.env.NODE_ENV || 'development';  
export const MONGO_URI = process.env.MONGO_URI;
export const encryptionKey = process.env.ENCRYPTION_KEY || 'default_encryption_key';
export const salt_rounds = process.env.SALT_ROUNDS ? parseInt(process.env.SALT_ROUNDS) : 12;
export const EMAIL_OTP_EXPIRES_IN_SECONDS = process.env.EMAIL_OTP_EXPIRES_IN_SECONDS ? parseInt(process.env.EMAIL_OTP_EXPIRES_IN_SECONDS) : 300;
export const EMAIL_FROM = process.env.EMAIL_FROM;
export const emailHost = process.env.EMAIL_HOST;
export const emailPort = process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT) : 587;
export const EMAIL_SECURE = process.env.EMAIL_SECURE === 'true';
export const emailUser = process.env.EMAIL_USER;
export const emailPass = process.env.EMAIL_PASS;
export const REDIS_URL = process.env.REDIS_URL;
export const accessTokenSecret_USER = process.env.ACCESS_TOKEN_SECRET_USER;
export const accessTokenSecret_ADMIN = process.env.ACCESS_TOKEN_SECRET_ADMIN;
export const REFRESH_TOKEN_SECRET_USER = process.env.REFRESH_TOKEN_SECRET_USER;
export const REFRESH_TOKEN_SECRET_ADMIN = process.env.REFRESH_TOKEN_SECRET_ADMIN;
export const PREFIX_ADMIN = process.env.PREFIX_ADMIN;
export const PREFIX_USER = process.env.PREFIX_USER;
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
export const AWS_REGION = process.env.AWS_REGION;
export const AWS_ACCESS_KEY = process.env.AWS_ACCESS_KEY;
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;
export const BUCKET_NAME = process.env.BUCKET_NAME;