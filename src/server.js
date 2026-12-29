import mongoose from "mongoose";
import { app } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";

try {
  await connectDB();
} catch (err) {
  logger.fatal({ err }, "MongoDB connection failed");
  process.exit(1);
}

const server = app.listen(env.port, () => {
  logger.info(`Listening on http://localhost:${env.port}`);
});

server.on("error", (err) => {
  logger.fatal({ err }, "HTTP server failed");
  process.exit(1);
});

let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(`${signal} received, shutting down`);

  setTimeout(() => {
    logger.error("Shutdown timed out");
    process.exit(1);
  }, 10_000).unref();

  server.close(async (err) => {
    try {
      if (err) throw err;
      await mongoose.disconnect();
      process.exit(0);
    } catch (error) {
      logger.error({ err: error }, "Error during shutdown");
      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
/*

curl.exe -i http://localhost:3000/

*/
