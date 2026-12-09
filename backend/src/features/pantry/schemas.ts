import { z } from "zod";
import { PANTRY_CATEGORY, PANTRY_UNIT, type PantryItemInput, type PantryItemPatch } from "./types.ts";

const LIMITS = { name: 100, quantity: 999_999.99 } as const;
const HUNDREDTHS_TOLERANCE = 1e-9;
const QUANTITY_ERROR = `Ingresa una cantidad mayor que 0, hasta ${LIMITS.quantity}, con máximo 2 decimales`;
const EMPTY_PATCH_ERROR = "Indica al menos un dato del alimento para actualizar";

function hasAtMostTwoDecimals(value: number): boolean {
  const hundredths = value * 100;
  return Math.abs(hundredths - Math.round(hundredths)) < HUNDREDTHS_TOLERANCE;
}

const fields = {
  name: z
    .string({ error: "Escribe el nombre del alimento" })
    .trim()
    .min(1, { error: "Escribe el nombre del alimento" })
    .max(LIMITS.name, { error: `El nombre admite máximo ${LIMITS.name} caracteres` }),
  quantity: z
    .number({ error: QUANTITY_ERROR })
    .positive({ error: QUANTITY_ERROR })
    .max(LIMITS.quantity, { error: QUANTITY_ERROR })
    .refine(hasAtMostTwoDecimals, { error: QUANTITY_ERROR }),
  unit: z.enum(PANTRY_UNIT, { error: "Selecciona una unidad: g, kg, ml, l o unidades" }),
  category: z.enum(PANTRY_CATEGORY, { error: "Selecciona una categoría válida" }),
};

// HU-09: a food saved without a category is filed under "other".
export const pantryItemSchema = z
  .object({ ...fields, category: fields.category.nullish() })
  .transform((item): PantryItemInput => ({ ...item, category: item.category ?? PANTRY_CATEGORY.OTHER }));

export const pantryItemPatchSchema = z
  .object(fields)
  .partial()
  .refine((patch: PantryItemPatch) => Object.values(patch).some((value) => value !== undefined), { error: EMPTY_PATCH_ERROR });
