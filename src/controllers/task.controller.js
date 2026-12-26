import mongoose from "mongoose";
import * as taskService from "../services/task.service.js";
const UPDATABLE_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "dueDate",
];

export async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask(
      req.user.id,
      req.params.id,
      req.validatedBody,
    );
    res.status(200).json({ status: "success", data: { task } });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.user.id, req.validatedBody);
    res.status(201).json({ status: "success", data: { task } });
  } catch (err) {
    next(err);
  }
}
export const listTasks = async (req, res, next) => {
  try {
    const { items, meta } = await taskService.listTasks(
      req.user.id,
      req.validatedQuery,
    );
    res.json({ status: "success", data: { tasks: items, meta } });
  } catch (err) {
    next(err);
  }
};
export async function getTask(req, res, next) {
  try {
    const task = await taskService.getTask(req.user.id, req.params.id);
    res.status(200).json({ status: "success", data: { task } });
  } catch (err) {
    next(err);
  }
}

function validationDetails(err) {
  return Object.fromEntries(
    Object.entries(err.errors).map(([field, e]) => [field, e.message]),
  );
}

export async function deleteTask(req, res, next) {
  try {
    await taskService.deleteTask(req.user.id, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
