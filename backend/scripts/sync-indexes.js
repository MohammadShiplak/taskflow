import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import { Task } from "../src/models/task.model.js";
import Project from "../src/models/project.model.js";

await connectDB();
try {
  await Task.syncIndexes();
  await Project.syncIndexes();
} finally {
  await mongoose.disconnect();
}
