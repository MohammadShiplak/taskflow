const port = Number(process.env.PORT ?? 3000);
const mongodbUri = process.env.MONGODB_URI;
const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173";
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

if (!mongodbUri) {
  throw new Error("MONGODB_URI is required");
}

export const env = { port, mongodbUri, corsOrigin };
