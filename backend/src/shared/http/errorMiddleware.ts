import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError, ERROR_CODE, notFound } from "./errors.ts";

interface HttpError extends Error {
  status: number;
  type?: unknown;
}

function isClientHttpError(error: unknown): error is HttpError {
  return error instanceof Error && "status" in error && typeof error.status === "number" && error.status >= 400 && error.status < 500;
}

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (isClientHttpError(error)) {
    return error.type === "entity.parse.failed"
      ? new AppError(400, ERROR_CODE.MALFORMED_JSON, "El cuerpo de la solicitud no es un JSON válido")
      : new AppError(error.status, ERROR_CODE.REQUEST_REJECTED, "La solicitud no es válida");
  }
  return new AppError(500, ERROR_CODE.INTERNAL_ERROR, "Ocurrió un error inesperado. Inténtalo de nuevo más tarde.");
}

export const handleUnknownRoute: RequestHandler = () => {
  throw notFound();
};

// Express identifies error middleware by its four parameters, so `_next` must stay.
export const handleErrors: ErrorRequestHandler = (error, _req, res, _next) => {
  const { status, code, message, details } = toAppError(error);
  if (status >= 500) console.error(error);
  res.status(status).json({ error: { code, message, ...(details && { details }) } });
};
