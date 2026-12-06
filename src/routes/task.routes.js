import { Router } from "express";
import {
  createTask,
  listTasks,
  getTask,
  deleteTask,
  updateTask,
} from "../controllers/task.controller.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
const router = Router();

router.post("/", createTask);

router.get("/", listTasks);
router.param("id", validateObjectId);
router.get("/:id", getTask);

router.delete("/:id", deleteTask);

router.patch("/:id", updateTask);

export default router;
//
//npm mObjectId("6b123c5c769ffede44486221");
