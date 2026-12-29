import { z } from "zod";
import { PROJECT_STATUS_VALUES } from "../constants/project.constants";

const dateField = z
  .string()
  .refine(
    (v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v),
    "Enter a valid date",
  );

export const projectFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(100, "Name must be at most 100 characters"),
    description: z
      .string()
      .trim()
      .max(1000, "Description must be at most 1000 characters"),
    status: z.enum(PROJECT_STATUS_VALUES),
    startDate: dateField,
    endDate: dateField,
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a valid color"),
  })
  .refine(
    (v) => v.startDate === "" || v.endDate === "" || v.startDate <= v.endDate,
    {
      message: "Deadline must be on or after the start date",
      path: ["endDate"],
    },
  );

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
