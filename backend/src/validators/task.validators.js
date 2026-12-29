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

// Only ISO strings: coerce alone turns null or true into a 1970 date
const isoDate = z
  .union([z.iso.date(), z.iso.datetime({ offset: true })])
  .pipe(z.coerce.date());

export const createTaskSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(TASK_STATUS_VALUES).optional(),
  priority: z.enum(TASK_PRIORITY_VALUES).optional(),
  dueDate: isoDate.optional(),
  startDate: isoDate.optional(),
  tags: z
    .array(z.string().trim().toLowerCase().min(1).max(30))
    .max(10)
    .optional(),
  project: objectIdSchema.optional(),
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .extend({
    dueDate: isoDate.nullable().optional(),
    startDate: isoDate.nullable().optional(),
    project: objectIdSchema.nullable().optional(),
    isArchived: z.boolean().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "Provide at least one field",
  });
