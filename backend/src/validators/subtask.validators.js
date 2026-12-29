// src/validators/subtask.validators.js
import { z } from "zod";
import { objectIdSchema } from "./common.validators.js";

export const taskIdParamSchema = z.object({ taskId: objectIdSchema }).strict();
export const subtaskParamsSchema = z
  .object({ taskId: objectIdSchema, subtaskId: objectIdSchema })
  .strict();

export const createSubtaskSchema = z
  .object({ title: z.string().trim().min(1).max(200) })
  .strict();

export const updateSubtaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    isCompleted: z.boolean().optional(),
  })
  .strict()
  .refine((b) => Object.keys(b).length > 0, {
    message: "Provide at least one field",
  });
