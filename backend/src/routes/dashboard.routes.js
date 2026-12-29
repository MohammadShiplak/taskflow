import { Router } from "express";
import * as ctrl from "../controllers/dashboard.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validateQuery } from "../middleware/validate.js";
import { dashboardQuerySchema } from "../validators/dashboard.validators.js";

const router = Router();

router.use(authenticate);
router.get("/", validateQuery(dashboardQuerySchema), ctrl.getDashboard);

export default router;
