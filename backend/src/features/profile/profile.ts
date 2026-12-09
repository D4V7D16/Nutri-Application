import { badRequest, ERROR_CODE, type AppError } from "../../shared/http/errors.ts";

// HU-05 does not fix an age range (the minimum age is a pending decision), so 13 to 120 years is accepted.
export const AGE_LIMITS = { min: 13, max: 120 } as const;

// Whole years between two ISO dates; a 29 February birthday turns over on 1 March in common years.
export function ageOn(birthDate: string, today: string): number {
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

// The age of a saved birth date, or null when it is impossible, so a bad row falls back to a neutral estimate.
export function plausibleAge(birthDate: string, today: string): number | null {
  const age = ageOn(birthDate, today);
  return birthDate < today && age <= AGE_LIMITS.max ? age : null;
}

function birthDateError(message: string): AppError {
  return badRequest(ERROR_CODE.VALIDATION_ERROR, message, [{ field: "birthDate", message }]);
}

export function assertBirthDateIsValid(birthDate: string, today: string): void {
  if (birthDate >= today) throw birthDateError("La fecha de nacimiento debe ser anterior a hoy");
  const age = ageOn(birthDate, today);
  if (age < AGE_LIMITS.min) throw birthDateError(`Debes tener al menos ${AGE_LIMITS.min} años para usar la plataforma`);
  if (age > AGE_LIMITS.max) throw birthDateError("Ingresa una fecha de nacimiento válida");
}
