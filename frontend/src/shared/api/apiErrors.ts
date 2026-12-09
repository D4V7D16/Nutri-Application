import { ApiError } from './httpClient'

export type FieldErrors<Field extends string> = Partial<Record<Field, string>>

const GENERIC_ERROR_MESSAGE = 'Ocurrió un error inesperado. Inténtalo de nuevo.'

export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : GENERIC_ERROR_MESSAGE
}

// Keeps the first backend validation message for each known form field.
export function toFieldErrors<Field extends string>(error: unknown, fields: readonly Field[]): FieldErrors<Field> {
  if (!(error instanceof ApiError)) return {}
  const result: FieldErrors<Field> = {}
  error.details.forEach(({ field, message }) => {
    const match = fields.find((candidate) => candidate === field)
    if (match && !result[match]) result[match] = message
  })
  return result
}
