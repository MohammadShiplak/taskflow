import jwt from "jsonwebtoken";

const secret = process.env.JWT_ACCESS_SECRET;

if (!secret || secret < 32)
  throw new Error(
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
