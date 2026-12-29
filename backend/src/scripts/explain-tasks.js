import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Task } from "../models/task.model.js";

await connectDB();
try {
  const owner = process.argv[2]; // your user id
  if (!owner) throw new Error("Pass a user id");

  const result = await Task.find({ owner, isArchived: false })
    .sort({ createdAt: -1, _id: -1 })
    .limit(10)
    .explain("executionStats");

  console.log(result.executionStats); // counts and stages
} finally {
  await mongoose.disconnect();
}
