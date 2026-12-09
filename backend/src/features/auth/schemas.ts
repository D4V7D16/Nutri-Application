import { z } from "zod";
import { INVALID_RESET_TOKEN_MESSAGE } from "../../shared/http/errors.ts";

export const PASSWORD_LIMITS = { min: 8, max: 128 } as const;
const NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 250;
const RESET_TOKEN_MAX_LENGTH = 128;

const INVALID_EMAIL = "Ingresa un correo electrónico válido";
const MISSING_PASSWORD = "Ingresa tu contraseña";
const TOO_LONG_PASSWORD = `La contraseña admite máximo ${PASSWORD_LIMITS.max} caracteres`;
const DIGIT_PATTERN = /\d/;
const SPECIAL_CHARACTER_PATTERN = /[^\p{L}\p{N}\s]/u;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const userNameSchema = z
  .string({ error: "Ingresa tu nombre" })
  .trim()
  .min(1, { error: "Ingresa tu nombre" })
  .max(NAME_MAX_LENGTH, { error: `El nombre admite máximo ${NAME_MAX_LENGTH} caracteres` });

const emailSchema = z
  .string({ error: INVALID_EMAIL })
  .trim()
  .toLowerCase()
  .max(EMAIL_MAX_LENGTH, { error: INVALID_EMAIL })
  .pipe(z.email({ error: INVALID_EMAIL }));

// Same rules the registration form shows; `abort` keeps one message per field, the first rule that fails.
const newPasswordSchema = z
  .string({ error: "Ingresa una contraseña" })
  .min(PASSWORD_LIMITS.min, { error: `La contraseña debe tener mínimo ${PASSWORD_LIMITS.min} caracteres`, abort: true })
  .max(PASSWORD_LIMITS.max, { error: TOO_LONG_PASSWORD, abort: true })
  .regex(DIGIT_PATTERN, { error: "La contraseña debe incluir al menos un número", abort: true })
  .regex(SPECIAL_CHARACTER_PATTERN, { error: "La contraseña debe incluir al menos un carácter especial" });

const currentPasswordSchema = z
  .string({ error: MISSING_PASSWORD })
  .min(1, { error: MISSING_PASSWORD })
  .max(PASSWORD_LIMITS.max, { error: TOO_LONG_PASSWORD });

export const registerSchema = z.object({
  name: userNameSchema,
  email: emailSchema,
  password: newPasswordSchema,
  acceptTerms: z.literal(true, { error: "Debes aceptar los términos y la autorización de tratamiento de datos personales" }),
});

// The email format is not checked at login: a malformed address simply matches no account.
export const loginSchema = z.object({
  email: z
    .string({ error: INVALID_EMAIL })
    .trim()
    .toLowerCase()
    .min(1, { error: INVALID_EMAIL })
    .max(EMAIL_MAX_LENGTH, { error: INVALID_EMAIL }),
  password: currentPasswordSchema,
  remember: z.boolean({ error: "Indica si deseas mantener la sesión iniciada" }).default(false),
});

export const deleteAccountSchema = z.object({
  password: currentPasswordSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z
    .string({ error: INVALID_RESET_TOKEN_MESSAGE })
    .trim()
    .min(1, { error: INVALID_RESET_TOKEN_MESSAGE })
    .max(RESET_TOKEN_MAX_LENGTH, { error: INVALID_RESET_TOKEN_MESSAGE }),
  password: newPasswordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
