import { TASK_STATUS } from "../constants/task.constants.js";
import { Task } from "../models/task.model.js";
import { AppError } from "../utils/AppError.js";

const MAX_LIST = 100;
const UPDATABLE_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "dueDate",
  "startDate",
  "tags",
  "isArchived",
];
function pickTaskFields(body) {
  return Object.fromEntries(
    UPDATABLE_FIELDS
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]]),
  );
}
export function createTask(userId, body) {
  return Task.create({ ...pickTaskFields(body), owner: userId });
}
export function listTasks(userId) {
  return Task.find({ owner: userId }).sort({ createdAt: -1 }).limit(MAX_LIST);
}

export async function getTask(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, owner: userId });
  if (!task) throw new AppError("Task not found", 404);
  return task;
}

export async function updateTask(userId, taskId, body) {
  const task = await Task.findOne({ _id: taskId, owner: userId });
  if (!task) throw new AppError("Task not found", 404);

  for (const field of UPDATABLE_FIELDS) {
    if (body[field] !== undefined) {
      task[field] = body[field];
    }
  }

  if (task.isModified("status")) {
    task.completedAt =
      task.status === TASK_STATUS.COMPLETED ? new Date() : undefined;
  }

  return task.save();
}
export async function deleteTask(userId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, owner: userId });
  if (!task) throw new AppError("Task not found", 404);
}
