import { User } from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import bcrypt from "bcrypt";
import { signAccessToken } from "../utils/tokens.js";

const DUMMY_PASSWORD_HASH = bcrypt.hashSync("not-a-real-password", 12);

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

export async function loginUser(credentials = {}) {
  const { email, password } = credentials ?? {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    throw new AppError("Email and password are required", 400);
  }

  // 1. Find the user and explicitly include the password hash.
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );

  // 2. Compare the submitted password.
  // If the user doesn't exist, compare against a dummy hash.
  const passwordHash = user ? user.password : DUMMY_PASSWORD_HASH;

  const isPasswordValid = await bcrypt.compare(password, passwordHash);

  // 3. Reject missing users, incorrect passwords, and inactive accounts.
  if (!user || !isPasswordValid || !user.isActive) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 4. Remove the password before returning the user.
  const safeUser = user.toObject();
  delete safeUser.password;

  // 5. Generate an access token.
  const accessToken = signAccessToken(user);

  // 6. Return the safe user and token.
  return {
    user: safeUser,
    accessToken,
  };
}
export async function getCurrentUser(userId) {
  const user = await User.findById(userId).select("name email role createdAt");
  if (!user) throw new AppError("user not found", 404);
  return user;
}
