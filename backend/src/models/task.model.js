import mongoose from "mongoose";
import {
  TASK_STATUS,
  TASK_STATUS_VALUES,
  TASK_PRIORITY,
  TASK_PRIORITY_VALUES,
  MAX_SUBTASKS,
} from "../constants/task.constants.js";

const subtasksSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },

    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);
const tasksSchema = new mongoose.Schema(
  {
    subtasks: {
      type: [subtasksSchema],
      default: [],
      validate: {
        validator: (value) => value.length <= MAX_SUBTASKS,
        message: `A Task can have at most ${MAX_SUBTASKS} subtasks`,
      },
    },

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
      enum: TASK_STATUS_VALUES,
      default: TASK_STATUS.TODO,
    },
    priority: {
      type: String,
      enum: TASK_PRIORITY_VALUES,
      default: TASK_PRIORITY.MEDIUM,
    },
    dueDate: Date,
    startDate: Date,
    completedAt: Date,
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
      default: [],
    },
    isArchived: { type: Boolean, default: false },
    owner: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    project: {
      type: mongoose.Schema.ObjectId,
      ref: "Project",
      default: null,
    },
    priorityRank: { type: Number, min: 1, max: 4, default: 2 },
  },

  { timestamps: true },
);

tasksSchema.index({ owner: 1, status: 1, dueDate: 1 });
tasksSchema.index({ owner: 1, project: 1, status: 1 });
tasksSchema.index({ owner: 1, isArchived: 1, createdAt: -1, _id: -1 });
tasksSchema.index({ owner: 1, isArchived: 1, priorityRank: -1, _id: -1 });
export const Task = mongoose.model("Task", tasksSchema);
