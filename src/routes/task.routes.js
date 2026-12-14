import { Router } from "express";
import * as ctrl from "../controllers/task.controller.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validateQuery } from "../middleware/validate.js";
import { listTasksQuerySchema } from "../validators/task.validators.js";
const router = Router();

router.use(authenticate); // every route below requires a valid token

router
  .route("/")
  .get(validateQuery(listTasksQuerySchema), ctrl.listTasks)
  .post(ctrl.createTask);
router
  .route("/:id")
  .get(validateObjectId, ctrl.getTask)
  .patch(validateObjectId, ctrl.updateTask)
  .delete(validateObjectId, ctrl.deleteTask);

export default router;
//
//npm mObjectId("6b123c5c769ffede44486221");
