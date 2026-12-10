import mongoose from "mongoose";

export const TASK_STATUS = ["todo", "in_progress", "completed "];

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];

const tasksSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title can not exceed 200 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description can not exceed 2000 characters"],
    },

    status: {
      type: String,
      enum: TASK_STATUS,
      default: "todo",
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: "medium",
    },
    dueDate: {
      type: Date,
    },
    owner: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);
tasksSchema.index({ owner: 1, createdAt: -1 });
export const Task = mongoose.model("Task", tasksSchema);
