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
