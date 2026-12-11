import { Task } from "../models/task.model.js";
import { AppError } from "../utils/AppError.js";

const MAX_LIST = 100;

function pickTaskFields({ title, description, status, priority, dueDate }) {
  const fields = { title, description, status, priority, dueDate };
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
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
  const task = await Task.findOneAndUpdate(
    { _id: taskId, owner: userId },
    { $set: pickTaskFields(body) },
    { new: true, runValidators: true },
  );
  if (!task) throw new AppError("Task not found", 404);
  return task;
}
export async function deleteTask(userId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, owner: userId });
  if (!task) throw new AppError("Task not found", 404);
}
