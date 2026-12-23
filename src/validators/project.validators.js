import { z } from "zod";
import { PROJECT_STATUS_VALUES } from "../constants/project.constants.js";

const dateOrNull = z.coerce.date().nullable();

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().max(1000).optional(),
    status: z.enum(PROJECT_STATUS_VALUES).optional(),
    startDate: dateOrNull.optional(),
    endDate: dateOrNull.optional(),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  })
  .strict()
  .refine(
    (project) =>
      !project.startDate ||
      !project.endDate ||
      project.startDate <= project.endDate,
    {
      message: "endDate must be on or after startDate",
      path: ["endDate"],
    },
  );

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(1000).optional(),
    status: z.enum(PROJECT_STATUS_VALUES).optional(),
    startDate: dateOrNull.optional(),
    endDate: dateOrNull.optional(),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  })
  .strict()
  .refine(
    (project) =>
      !project.startDate ||
      !project.endDate ||
      project.startDate <= project.endDate,
    {
      message: "endDate must be on or after startDate",
      path: ["endDate"],
    },
  );

export const listProjectsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(PROJECT_STATUS_VALUES).optional(),
    sortBy: z.enum(["createdAt", "endDate"]).default("createdAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();
