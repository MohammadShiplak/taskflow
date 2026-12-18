// src/controllers/subtask.controller.js
import * as subtaskService from "../services/subtask.service.js";

export const addSubtask = async (req, res, next) => {
  try {
    const task = await subtaskService.addSubtask(
      req.user.id,
      req.params.taskId,
      req.validatedBody,
    );
    res.status(201).json({ status: "success", data: { task } });
  } catch (err) {
    next(err);
  }
};

export const updateSubtask = async (req, res, next) => {
  try {
    const { taskId, subtaskId } = req.params;
    const task = await subtaskService.updateSubtask(
      req.user.id,
      taskId,
      subtaskId,
      req.validatedBody,
    );
    res.status(200).json({ status: "success", data: { task } });
  } catch (err) {
    next(err);
  }
};

export const deleteSubtask = async (req, res, next) => {
  try {
    const { taskId, subtaskId } = req.params;
    const task = await subtaskService.deleteSubtask(
      req.user.id,
      taskId,
      subtaskId,
    );
    res.status(200).json({ status: "success", data: { task } });
  } catch (err) {
    next(err);
  }
};
