import { Task } from "../models/task.model.js";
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
  const tasks = await Task.find().sort({ createdAt: -1 }).limit(50).lean();
  res.json({ data: tasks });
}
