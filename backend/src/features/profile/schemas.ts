import { z } from "zod";
import { userNameSchema } from "../auth/schemas.ts";
import { SEX } from "./types.ts";

export const profileSchema = z.object({
  name: userNameSchema,
  birthDate: z.iso.date({ error: "Ingresa una fecha de nacimiento válida" }),
  sex: z.enum(SEX, { error: "Selecciona tu sexo" }),
});
