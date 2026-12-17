import {
  PRIORITY_RANK,
  TASK_PRIORITY,
  TASK_STATUS,
} from "../constants/task.constants.js";
import { Task } from "../models/task.model.js";
import { AppError } from "../utils/AppError.js";
import { buildPaginationMeta, getSkip } from "../utils/pagination.js";
import { assertProjectOwned } from "./project.service.js";
import { buildTaskFilter } from "./task.filters.js";
import { buildTaskSort } from "./task.sort.js";
const UPDATABLE_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "dueDate",
  "startDate",
  "tags",
  "isArchived",
  "project",
];
function pickTaskFields(body) {
  return Object.fromEntries(
    UPDATABLE_FIELDS.filter((field) => body[field] !== undefined).map(
      (field) => [field, body[field]],
    ),
  );
}
export async function createTask(userId, body) {
  const data = pickTaskFields(body);
  await assertProjectOwned(userId, data.project);
  return Task.create({
    ...data,
    owner: userId,
    priorityRank: PRIORITY_RANK[data.priority ?? TASK_PRIORITY.MEDIUM],
  });
}
export async function listTasks(userId, query) {
  const filter = buildTaskFilter(userId, query);
  const sort = buildTaskSort(query.sortBy, query.order);
  const skip = getSkip(query.page, query.limit);

  const findQuery = Task.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(query.limit)
    .lean();

  if (query.sortBy === "title") {
    findQuery.collation({ locale: "en", strength: 2 });
  }

  const [items, total] = await Promise.all([
    findQuery,
    Task.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page: query.page, limit: query.limit, total }),
  };
}

export async function getTask(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, owner: userId });
  if (!task) throw new AppError("Task not found", 404);
  return task;
}

export async function updateTask(userId, taskId, body) {
  const task = await Task.findOne({ _id: taskId, owner: userId });
  if (!task) throw new AppError("Task not found", 404);

  if (body.project !== undefined) {
    await assertProjectOwned(userId, body.project);
  }

  for (const field of UPDATABLE_FIELDS) {
    if (body[field] !== undefined) {
      task[field] = body[field];
    }
  }

  if (task.isModified("status")) {
    task.completedAt =
      task.status === TASK_STATUS.COMPLETED ? new Date() : undefined;
  }

  if (task.isModified("priority")) {
    task.priorityRank = PRIORITY_RANK[task.priority];
  }

  return task.save();
}
export async function deleteTask(userId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, owner: userId });
  if (!task) throw new AppError("Task not found", 404);
}
