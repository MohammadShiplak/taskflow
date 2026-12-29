import { rateLimit } from "express-rate-limit";
import { AppError } from "../utils/AppError.js";

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new AppError("Too many attempts, try again later", 429)),
});
