import mongoose from "mongoose";
import dotenv from "dotenv";


export const checkConnectionDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log(`Connected to MongoDB ${process.env.MONGO_URI}`);
    } catch (error) {               
    console.log("Error connecting to MongoDB:", error);
    }
};