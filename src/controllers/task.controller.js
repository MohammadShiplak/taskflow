import mongoose from "mongoose";
import { Task } from "../models/task.model.js";
const UPDATABLE_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "dueDate",
];

export async function updateTask(req, res) {
  const updates = {};

  for (const field of UPDATABLE_FIELDS) {
    if (req.body?.[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: "No updatable fields provided" });
  }

  try {
    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ data: task });
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res
        .status(400)
        .json({ error: "Validation failed", details: validationDetails(err) });
    }
    throw err;
  }
}

export async function createTask(req, res) {
  const { title, description, status, priority, dueDate } = req.body ?? {};

  try {
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
    });
    res.status(201).json({ data: task });
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      const details = Object.fromEntries(
        Object.entries(err.errors).map(([field, e]) => [field, e.message]),
      );
      return res.status(400).json({ error: "Validation failed", details });
    }
    throw err;
  }
}
export async function listTasks(req, res) {
  // TEMPORARY: a hard limit until real pagination in a later step
  const tasks = await Task.find()
    .select("title description status priority dueDate")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ data: tasks });
}

export async function getTask(req, res) {
  const task = await Task.findById(req.params.id).lean();

  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  res.json({ data: task });
}

function validationDetails(err) {
  return Object.fromEntries(
    Object.entries(err.errors).map(([field, e]) => [field, e.message]),
  );
}

export async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  res.status(204).send();
}
