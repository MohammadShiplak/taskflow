import { Router } from "express";
import * as ctrl from "../controllers/task.controller.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { authenticate } from "../middleware/auth.middleware.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validate.js";
import {
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema,
} from "../validators/task.validators.js";
import * as subtaskCtrl from "../controllers/subtask.controller.js";
import {
  createSubtaskSchema,
  subtaskParamsSchema,
  taskIdParamSchema,
  updateSubtaskSchema,
} from "../validators/subtask.validators.js";
const router = Router();

router.use(authenticate); // every route below requires a valid token

router
  .route("/")
  .get(validateQuery(listTasksQuerySchema), ctrl.listTasks)
  .post(validateBody(createTaskSchema), ctrl.createTask);

router.post(
  "/:taskId/subtasks",
  validateParams(taskIdParamSchema),
  validateBody(createSubtaskSchema),
  subtaskCtrl.addSubtask,
);
router
  .route("/:taskId/subtasks/:subtaskId")
  .patch(
    validateParams(subtaskParamsSchema),
    validateBody(updateSubtaskSchema),
    subtaskCtrl.updateSubtask,
  )
  .delete(
    validateParams(subtaskParamsSchema),
    subtaskCtrl.deleteSubtask,
  );

router
  .route("/:id")
  .get(validateObjectId, ctrl.getTask)
  .patch(validateObjectId, validateBody(updateTaskSchema), ctrl.updateTask)
  .delete(validateObjectId, ctrl.deleteTask);

export default router;
//
//npm mObjectId("6b123c5c769ffede44486221");
