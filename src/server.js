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

app.listen(env.port, () => {
  logger.info(`Listening on http://localhost:${env.port}`);
});
/*

curl.exe -i http://localhost:3000/

*/
