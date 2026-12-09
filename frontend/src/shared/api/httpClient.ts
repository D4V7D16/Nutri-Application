import { clearToken, getToken } from './tokenStore'

const API_BASE_URL = `${(import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '')}/api`
const SESSION_REJECTED = { status: 401, code: 'UNAUTHORIZED' } as const

const FALLBACK_ERRORS = {
  network: { code: 'NETWORK_ERROR', message: 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.' },
  unexpected: { code: 'UNEXPECTED_ERROR', message: 'Ocurrió un error inesperado. Inténtalo de nuevo.' },
} as const

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ApiRequestOptions {
  method?: HttpMethod
  body?: unknown
  token?: string
}

export interface ApiErrorDetail {
  field: string
  message: string
}

interface ErrorEnvelope {
  error: { code: string; message: string; details?: ApiErrorDetail[] }
}

export class ApiError extends Error {
  status: number
  code: string
  details: ApiErrorDetail[]

  constructor(status: number, code: string, message: string, details: ApiErrorDetail[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

function isErrorEnvelope(body: unknown): body is ErrorEnvelope {
  if (typeof body !== 'object' || body === null || !('error' in body)) return false
  const { error } = body as { error: unknown }
  return typeof error === 'object' && error !== null && 'code' in error && 'message' in error
}

function buildHeaders(token: string | null, hasBody: boolean): HeadersInit {
  return {
    Accept: 'application/json',
    ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function send(path: string, { method = 'GET', body }: ApiRequestOptions, token: string | null): Promise<Response> {
  const hasBody = body !== undefined
  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: buildHeaders(token, hasBody),
      body: hasBody ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, FALLBACK_ERRORS.network.code, FALLBACK_ERRORS.network.message)
  }
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (text === '') return undefined
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function toApiError(status: number, body: unknown): ApiError {
  if (!isErrorEnvelope(body)) return new ApiError(status, FALLBACK_ERRORS.unexpected.code, FALLBACK_ERRORS.unexpected.message)
  const { code, message, details } = body.error
  return new ApiError(status, code, message, details ?? [])
}

function isSessionRejected(error: ApiError): boolean {
  return error.status === SESSION_REJECTED.status && error.code === SESSION_REJECTED.code
}

// JSON request with the stored token, or an explicit one not stored yet; a rejected stored token is dropped (a wrong-password 401 is not).
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const usesStoredToken = options.token === undefined
  const token = options.token ?? getToken()
  const response = await send(path, options, token)
  if (response.status === 204) return undefined as T
  const body = await readJson(response)
  if (response.ok) return body as T
  const error = toApiError(response.status, body)
  if (usesStoredToken && token && isSessionRejected(error)) clearToken()
  throw error
}
