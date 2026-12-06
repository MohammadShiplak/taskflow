import { User } from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";

export async function registerUser({ name, email, password }) {
  try {
    const user = await User.create({ name, email, password });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  } catch (err) {
    if (err.code === 11000) throw new AppError("Email already in user", 409);
    throw err;
  }
}
