import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import { PRIORITY_RANK } from "../src/constants/task.constants.js";
import { Task } from "../src/models/task.model.js";

await connectDB();

try {
  await Task.bulkWrite(
    Object.entries(PRIORITY_RANK).map(([priority, rank]) => ({
      updateMany: {
        filter: { priority },
        update: { $set: { priorityRank: rank } },
      },
    })),
  );
} finally {
  await mongoose.disconnect();
}
