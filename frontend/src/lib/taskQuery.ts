import { z } from "zod";
import {
  PAGE_SIZES,
  SORT_FIELD_VALUES,
  TASK_PRIORITY_VALUES,
  TASK_STATUS_VALUES,
} from "../constants/task.constants";
import type { ListTasksParams } from "../types/api";

const pageSchema = z.coerce.number().int().min(1);
const limitSchema = z.coerce
  .number()
  .refine((n) => (PAGE_SIZES as readonly number[]).includes(n));
const searchSchema = z.string().trim().min(1).max(100);
const statusSchema = z.enum(TASK_STATUS_VALUES);
const prioritySchema = z.enum(TASK_PRIORITY_VALUES);
const projectSchema = z.string().regex(/^[0-9a-fA-F]{24}$/);
const sortBySchema = z.enum(SORT_FIELD_VALUES);
const orderSchema = z.enum(["asc", "desc"]);

function read<T>(schema: z.ZodType<T>, value: string | null): T | undefined {
  if (value === null) return undefined;
  const result = schema.safeParse(value);
  return result.success ? result.data : undefined;
}

export function parseTaskParams(sp: URLSearchParams): ListTasksParams {
  return {
    page: read(pageSchema, sp.get("page")) ?? 1,
    limit: read(limitSchema, sp.get("limit")) ?? 10,
    sortBy: read(sortBySchema, sp.get("sortBy")) ?? "createdAt",
    order: read(orderSchema, sp.get("order")) ?? "desc",
    search: read(searchSchema, sp.get("search")),
    status: read(statusSchema, sp.get("status")),
    priority: read(prioritySchema, sp.get("priority")),
    project: read(projectSchema, sp.get("project")),
    overdue: sp.get("overdue") === "true" ? true : undefined,
    isArchived: sp.get("isArchived") === "true" ? true : undefined,
  };
}
