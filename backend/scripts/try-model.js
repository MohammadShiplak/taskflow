import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import { Task } from "../src/models/task.model.js";

await connectDB();

try {
  const task = await Task.create({
    title: "learn mongoose",
    priority: "high",
  });
  console.log(task.toObject());
} catch (error) {
  console.log(error.name);
  console.log(error.message);
  console.log(Object.keys(error.error ?? {}));
} finally {
  await mongoose.disconnect();
}
