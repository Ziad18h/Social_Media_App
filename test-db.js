import mongoose from "mongoose";

const checkComment = async () => {
    try {
        await mongoose.connect("mongodb://localhost:27017/SocialMediaApp"); // guess DB name or use env if needed
        const db = mongoose.connection.useDb("test"); // wait, let's just use the connection from the app
        // better yet, we can just connect and find from the model
    } catch(e) {
        console.error(e)
    }
}
