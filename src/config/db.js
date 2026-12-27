import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";
export async function connectDB() {
  await mongoose.connect(env.mongodbUri, {
    serverSelectionTimeoutMS: 5000,
  });
  logger.info("MongoDB connected");
}
