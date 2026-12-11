import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import { AppError } from "./AppError.js";
const secret = process.env.JWT_ACCESS_SECRET;

if (!secret || secret.length < 32)
  throw new AppError(
    "JWT_ACCESS_SECRET must be configured and at least 32 characters long",
  );

export function signAccessToken(user) {
  const payload = {
    sub: user._id.toString(),
    role: user.role,
  };

  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
    algorithm: "HS256",
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, secret, { algorithms: ["HS256"] });
}

export const REFRESH_TTL_MS =
  (Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 7) * 24 * 60 * 60 * 1000;

export function generateRefreshToken() {
  return crypto.randomBytes(48).toString("hex");
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
