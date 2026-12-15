import { TASK_STATUS } from "../constants/task.constants.js";
import { Task } from "../models/task.model.js";
import { AppError } from "../utils/AppError.js";
import { buildTaskFilter } from "./task.filters.js";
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
    UPDATABLE_FIELDS.filter((field) => body[field] !== undefined).map(
      (field) => [field, body[field]],
    ),
  );
}
export function createTask(userId, body) {
  return Task.create({ ...pickTaskFields(body), owner: userId });
}
export async function listTasks(userId, query) {
  const filter = buildTaskFilter(userId, query);
  const sortDirection = query.order === "asc" ? 1 : -1;
  return Task.find(filter)
    .sort({ [query.sortBy]: sortDirection })
    .skip((query.page - 1) * query.limit)
    .limit(query.limit)
    .lean();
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
