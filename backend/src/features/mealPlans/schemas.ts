import { z } from "zod";
import { SEX, type PersonalData } from "./types.ts";

// The profile still lives in the browser, so both fields and the body itself are optional.
export const generateMealPlanSchema = z
  .object({
    birthDate: z.iso.date({ error: "Ingresa una fecha de nacimiento válida" }).nullish(),
    sex: z.enum(SEX, { error: "Selecciona un sexo válido" }).nullish(),
  })
  .nullish()
  .transform((body): PersonalData => ({ birthDate: body?.birthDate ?? null, sex: body?.sex ?? null }));
