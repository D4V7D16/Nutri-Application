import { z } from "zod";
import { heightSchema, weightSchema } from "../../shared/lib/bodyMetrics.ts";
import { ACTIVITY_LEVEL } from "./types.ts";

const EARLIEST_DATE = "1900-01-01";
const INVALID_DATE = "Ingresa una fecha de medición válida";

export const measurementSchema = z.object({
  weightKg: weightSchema("Ingresa un peso entre 30 y 300 kg, con máximo un decimal"),
  heightCm: heightSchema("Ingresa una estatura entre 100 y 250 cm"),
  activityLevel: z.enum(ACTIVITY_LEVEL, { error: "Selecciona tu nivel de actividad física" }),
  measuredAt: z.iso
    .date({ error: INVALID_DATE })
    .refine((date) => date >= EARLIEST_DATE, { error: INVALID_DATE })
    .nullish(),
});

export type MeasurementInput = z.infer<typeof measurementSchema>;
