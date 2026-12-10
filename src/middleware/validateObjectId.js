import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

export function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError("Task not found", 404));
  }
  next();
}
