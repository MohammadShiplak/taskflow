import { User } from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/tokens.js";

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError("Authentication required ", 401);
    }
    const token = header.slice(7);

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        throw new AppError("Access Token expired", 401);
      }
      throw new AppError("Invalid access token", 401);
    }

    const user = await User.findById(payload.sub).select("_id role isActive");

    if (!user || !user.isActive) {
      throw new AppError("Authentication required", 401);
    }

    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to do this", 403));
    }
    return next();
  };
}
