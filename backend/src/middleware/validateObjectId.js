import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

export function validateObjectIdFor(resource) {
  return (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(new AppError(`${resource} not found`, 404));
    }
    next();
  };
}

export const validateObjectId = validateObjectIdFor("Task");
