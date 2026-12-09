export const ERROR_CODE = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  MALFORMED_JSON: "MALFORMED_JSON",
  REQUEST_REJECTED: "REQUEST_REJECTED",
  TARGET_NOT_BELOW: "TARGET_NOT_BELOW",
  TARGET_NOT_ABOVE: "TARGET_NOT_ABOVE",
  DATE_NOT_FUTURE: "DATE_NOT_FUTURE",
  DATE_IN_FUTURE: "DATE_IN_FUTURE",
  UNAUTHORIZED: "UNAUTHORIZED",
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  EMAIL_TAKEN: "EMAIL_TAKEN",
  INVALID_RESET_TOKEN: "INVALID_RESET_TOKEN",
  TOO_MANY_REQUESTS: "TOO_MANY_REQUESTS",
  NOT_FOUND: "NOT_FOUND",
  CONDITIONS_EXIST: "CONDITIONS_EXIST",
  MEASUREMENT_REQUIRED: "MEASUREMENT_REQUIRED",
  PREVIOUS_OUTCOME_REQUIRED: "PREVIOUS_OUTCOME_REQUIRED",
  ACTIVE_GOAL_EXISTS: "ACTIVE_GOAL_EXISTS",
  PREREQUISITES_MISSING: "PREREQUISITES_MISSING",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ERROR_CODE)[keyof typeof ERROR_CODE];

export interface ErrorDetail {
  field: string;
  message: string;
}

export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details: readonly ErrorDetail[] | undefined;

  constructor(status: number, code: ErrorCode, message: string, details?: readonly ErrorDetail[]) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function badRequest(code: ErrorCode, message: string, details?: readonly ErrorDetail[]): AppError {
  return new AppError(400, code, message, details);
}

export function unauthorized(): AppError {
  return new AppError(401, ERROR_CODE.UNAUTHORIZED, "Inicia sesión para continuar");
}

// One message for unknown email, inactive account and wrong password, so none of them can be probed.
export function invalidCredentials(): AppError {
  return new AppError(401, ERROR_CODE.INVALID_CREDENTIALS, "Correo o contraseña incorrectos");
}

export const INVALID_RESET_TOKEN_MESSAGE = "El enlace para restablecer la contraseña no es válido o ya venció.";

// One answer for unknown, expired and already used tokens.
export function invalidResetToken(): AppError {
  return badRequest(ERROR_CODE.INVALID_RESET_TOKEN, INVALID_RESET_TOKEN_MESSAGE);
}

export function tooManyRequests(): AppError {
  return new AppError(429, ERROR_CODE.TOO_MANY_REQUESTS, "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.");
}

export function notFound(message = "No encontramos el recurso solicitado"): AppError {
  return new AppError(404, ERROR_CODE.NOT_FOUND, message);
}

export function conflict(code: ErrorCode, message: string): AppError {
  return new AppError(409, code, message);
}
