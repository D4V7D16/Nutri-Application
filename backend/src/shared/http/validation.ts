import { z } from "zod";
import { badRequest, ERROR_CODE } from "./errors.ts";

z.config(z.locales.es());

export function parseInput<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const details = result.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
  throw badRequest(ERROR_CODE.VALIDATION_ERROR, details[0]?.message ?? "Datos no válidos", details);
}
