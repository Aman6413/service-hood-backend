import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";

console.log("MongoDB URL from .env:", process.env.MONGODB_URL);

mongoose.connect(process.env.MONGODB_URL || "")
  .then(() => console.log("✅ Connected to database"))
  .catch((err) => console.log("❌ Error connecting to MongoDB:", err.message));
