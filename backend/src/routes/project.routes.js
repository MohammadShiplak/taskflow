import { Router } from "express";
import * as ctrl from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validateObjectIdFor } from "../middleware/validateObjectId.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import {
  createProjectSchema,
  listProjectsQuerySchema,
  updateProjectSchema,
} from "../validators/project.validators.js";

const router = Router();

router.use(authenticate);
router
  .route("/")
  .post(validateBody(createProjectSchema), ctrl.createProject)
  .get(validateQuery(listProjectsQuerySchema), ctrl.listProjects);
router
  .route("/:id")
  .get(validateObjectIdFor("Project"), ctrl.getProject)
  .patch(
    validateObjectIdFor("Project"),
    validateBody(updateProjectSchema),
    ctrl.updateProject,
  )
  .delete(validateObjectIdFor("Project"), ctrl.deleteProject);

export default router;
