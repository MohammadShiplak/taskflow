const port = Number(process.env.PORT ?? 3000);
const mongodbUri = process.env.MONGODB_URI;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

if (!mongodbUri) {
  throw new Error("MONGODB_URI is required");
}

export const env = { port, mongodbUri };
