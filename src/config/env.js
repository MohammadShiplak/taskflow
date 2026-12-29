function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

const nodeEnv = process.env.NODE_ENV || "development";
if (!["development", "test", "production"].includes(nodeEnv)) {
  throw new Error("NODE_ENV must be development, test or production");
}

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const jwtAccessSecret = required("JWT_ACCESS_SECRET");
if (jwtAccessSecret.length < 32) {
  throw new Error("JWT_ACCESS_SECRET must be at least 32 characters");
}

const jwtAccessExpiresIn = required("JWT_ACCESS_EXPIRES_IN");
if (!/^[1-9]\d*[smhd]$/.test(jwtAccessExpiresIn)) {
  throw new Error("JWT_ACCESS_EXPIRES_IN must look like 15m or 1h");
}

const refreshTtlDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7);
if (!Number.isFinite(refreshTtlDays) || refreshTtlDays <= 0) {
  throw new Error("REFRESH_TOKEN_TTL_DAYS must be a positive number");
}

export const env = Object.freeze({
  nodeEnv,
  port,
  mongodbUri: required("MONGODB_URI"),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  jwtAccessSecret,
  jwtAccessExpiresIn,
  refreshTtlDays,
});
