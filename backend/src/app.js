import express from "express";
import mongoose from "mongoose";
import { env } from "./config/env.js";
import taskRoutes from "./routes/task.routes.js";
import authRoutes from "./routes/auth.routes.js";
import projectRoutes from "./routes/project.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import cookieParser from "cookie-parser";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import helmet from "helmet";
import cors from "cors";
import pinoHttp from "pino-http";
import { logger } from "./utils/logger.js";
import { openApiSpec } from "./docs/openapi.js";
export const app = express();
const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

app.use(pinoHttp({ logger }));
app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS || 0));

app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

app.get("/api-docs/", (req, res) => {
  res.json(openApiSpec);
});

app.get("/health", (req, res) => {
  const state = mongoose.connection.readyState;
  const healthy = state === 1;
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "unavailable",
    database: DB_STATES[state],
  });
});

app.use(notFound);
app.use(errorHandler);
