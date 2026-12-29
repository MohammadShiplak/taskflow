import { z } from "zod";

export const dashboardQuerySchema = z
  .object({
    weeks: z.coerce.number().int().min(1).max(26).default(8),
  })
  .strict();
