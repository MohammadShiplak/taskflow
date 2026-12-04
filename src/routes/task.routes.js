import { Router } from "express";
import { createTask, listTasks } from "../controllers/task.controller.js";

const router = Router();

router.post("/", createTask);

router.get("/", listTasks);

export default router;
