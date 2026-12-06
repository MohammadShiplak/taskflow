import express from "express";
import mongoose from "mongoose";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import taskRoutes from "./routes/task.routes.js";
const app = express();

app.use(express.json());
app.use("/api/v1/tasks", taskRoutes);

const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

app.get("/api/v1/health", (req, res) => {
  res.json({
    status: "ok",
    database: DB_STATES[mongoose.connection.readyState],
  });
});

app.get("/api/v1/ping", (req, res) => {
  res.send("pong");
});

try {
  await connectDB();
} catch (err) {
  console.error("MongoDB connection failed:", err.message);
  process.exit(1);
}

app.listen(env.port, () => {
  console.log(`Listening on http://localhost:${env.port}`);
});
/*

curl.exe -i http://localhost:3000/

*/
