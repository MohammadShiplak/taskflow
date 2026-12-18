import { z } from "zod";
import {
  TASK_PRIORITY_VALUES,
  TASK_STATUS_VALUES,
} from "../constants/task.constants.js";
import { objectIdSchema } from "./common.validators.js";

const booleanString = z.enum(["true", "false"]).transform((value) => value === "true");

export const listTasksQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(TASK_STATUS_VALUES).optional(),
    priority: z.enum(TASK_PRIORITY_VALUES).optional(),
    project: objectIdSchema.optional(),
    tags: z
      .string()
      .optional()
      .transform((value) =>
        value
          ? value
              .split(",")
              .map((tag) => tag.trim().toLowerCase())
              .filter(Boolean)
          : undefined,
      ),
    dueBefore: z.coerce.date().optional(),
    dueAfter: z.coerce.date().optional(),
    overdue: booleanString.optional(),
    isArchived: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    sortBy: z
      .enum(["createdAt", "updatedAt", "dueDate", "priority", "title"])
      .default("createdAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict()
  .refine(
    (query) =>
      !query.dueAfter || !query.dueBefore || query.dueAfter <= query.dueBefore,
    {
      message: "dueAfter must be before dueBefore",
      path: ["dueAfter"],
    },
  );
