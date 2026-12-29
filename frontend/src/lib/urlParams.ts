// src/lib/urlParams.ts
import { z, type ZodType } from "zod";

export const pageSchema = z.coerce.number().int().min(1);
export const searchSchema = z.string().trim().min(1).max(100);

export function read<T>(
  schema: ZodType<T>,
  value: string | null,
): T | undefined {
  if (value === null) return undefined;
  const result = schema.safeParse(value);
  return result.success ? result.data : undefined;
}
