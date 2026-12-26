import mongoose from "mongoose";
import * as taskService from "../services/task.service.js";
const UPDATABLE_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "dueDate",
];

export async function updateTask(req, res) {
  const task = await taskService.updateTask(
    req.user.id,
    req.params.id,
    req.validatedBody,
  );
  res.status(200).json({ status: "success", data: { task } });
}

export async function createTask(req, res) {
  const task = await taskService.createTask(req.user.id, req.validatedBody);
  res.status(201).json({ status: "success", data: { task } });
}
export const listTasks = async (req, res) => {
  const { items, meta } = await taskService.listTasks(
    req.user.id,
    req.validatedQuery,
  );
  res.json({ status: "success", data: { tasks: items, meta } });
};
export async function getTask(req, res) {
  const task = await taskService.getTask(req.user.id, req.params.id);
  res.status(200).json({ status: "success", data: { task } });
}

function validationDetails(err) {
  return Object.fromEntries(
    Object.entries(err.errors).map(([field, e]) => [field, e.message]),
  );
}

export async function deleteTask(req, res) {
  await taskService.deleteTask(req.user.id, req.params.id);
  res.status(204).send();
}
