import { z } from "zod";
import {
  TASK_PRIORITY_VALUES,
  TASK_STATUS_VALUES,
} from "../constants/task.constants";

export function parseTags(input: string): string[] {
  const tags = input
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(tags)];
}

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters"),
  status: z.enum(TASK_STATUS_VALUES),
  priority: z.enum(TASK_PRIORITY_VALUES),
  dueDate: z
    .string()
    .refine(
      (v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v),
      "Enter a valid date",
    ),
  project: z
    .string()
    .refine((v) => v === "" || /^[0-9a-fA-F]{24}$/.test(v), "Invalid project"),
  tags: z
    .string()
    .refine(
      (v) => parseTags(v).every((t) => t.length <= 30),
      "Each tag must be at most 30 characters",
    ),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;
