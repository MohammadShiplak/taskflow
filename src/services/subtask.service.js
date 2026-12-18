// src/services/subtask.service.js
import { Task } from "../models/task.model.js";
import { MAX_SUBTASKS } from "../constants/task.constants.js";

const notFound = (msg) => Object.assign(new Error(msg), { statusCode: 404 });

export async function addSubtask(userId, taskId, { title }) {
  const task = await Task.findOneAndUpdate(
    {
      _id: taskId,
      owner: userId,
      [`subtasks.${MAX_SUBTASKS - 1}`]: { $exists: false }, // fewer than MAX subtasks
    },
    { $push: { subtasks: { title } } },
    { new: true, runValidators: true },
  ).lean();

  if (task) return task;

  // Why did it fail? Not found, or full?
  const exists = await Task.exists({ _id: taskId, owner: userId });
  if (!exists) throw notFound("Task not found");
  throw Object.assign(
    new Error(`A task can have at most ${MAX_SUBTASKS} subtasks`),
    { statusCode: 409 },
  );
}

export async function updateSubtask(userId, taskId, subtaskId, changes) {
  const set = {};
  if (changes.title !== undefined) set["subtasks.$.title"] = changes.title;
  if (changes.isCompleted !== undefined)
    set["subtasks.$.isCompleted"] = changes.isCompleted;

  const task = await Task.findOneAndUpdate(
    { _id: taskId, owner: userId, "subtasks._id": subtaskId },
    { $set: set },
    { new: true, runValidators: true },
  ).lean();

  if (!task) throw notFound("Subtask not found");
  return task;
}

export async function deleteSubtask(userId, taskId, subtaskId) {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, owner: userId, "subtasks._id": subtaskId },
    { $pull: { subtasks: { _id: subtaskId } } },
    { new: true },
  ).lean();

  if (!task) throw notFound("Subtask not found");
  return task;
}
