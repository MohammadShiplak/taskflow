import { AppError } from "../utils/AppError.js";

export function notFound(req, res, next) {
  next(new AppError("Route not found", 404));
}

function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err.type === "entity.parse.failed")
    return new AppError("Invalid JSON", 400);
  if (err.name === "CastError") return new AppError(`Invalid ${err.path}`, 400);
  if (err.name === "ValidationError") return new AppError(err.message, 400);
  if (err.code === 11000) return new AppError("Resource already exists", 409);
  return err;
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const error = toAppError(err);
  const status = error.statusCode || 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    status: status < 500 ? "fail" : "error",
    message: status < 500 ? error.message : "Internal server error",
  });
}
