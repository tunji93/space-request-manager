import { ApiError } from './api-error'
import type {
  ValidationProblemDetails,
} from '../types/api'
import type {
  CsrfTokenResponse,
} from '../types/auth'

type HttpMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'PATCH'
  | 'DELETE'

interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  signal?: AbortSignal
}

let csrfToken: string | null = null

export function clearCsrfToken(): void {
  csrfToken = null
}

async function getCsrfToken(): Promise<string> {
  if (csrfToken) {
    return csrfToken
  }

  const response = await fetch('/api/auth/csrf', {
    credentials: 'same-origin',
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new ApiError(
      response.status,
      'Unable to establish a secure session.',
    )
  }

  const data: CsrfTokenResponse =
    await response.json()

  csrfToken = data.token

  return csrfToken
}

async function createApiError(
  response: Response,
): Promise<ApiError> {
  let problem: ValidationProblemDetails | undefined

  try {
    problem = await response.json()
  } catch {
    // Some error responses have no JSON body.
  }

  const fallbackMessages: Record<number, string> = {
    400: 'The request could not be processed.',
    401: 'Authentication is required.',
    403: 'You do not have permission to perform this action.',
    404: 'The requested resource could not be found.',
    409: 'The request has changed. Please refresh and try again.',
  }

  const message =
    response.status >= 500
      ? 'An unexpected server error occurred.'
      : problem?.detail ??
        problem?.title ??
        fallbackMessages[response.status] ??
        'An unexpected error occurred.'

  return new ApiError(
    response.status,
    message,
    problem,
    problem?.errors,
  )
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    signal,
  } = options

  const headers = new Headers({
    Accept: 'application/json',
  })

  if (body !== undefined) {
    headers.set(
      'Content-Type',
      'application/json',
    )
  }

  if (method !== 'GET') {
    headers.set(
      'X-CSRF-TOKEN',
      await getCsrfToken(),
    )
  }

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    credentials: 'same-origin',
    cache: 'no-store',
    body:
      body !== undefined
        ? JSON.stringify(body)
        : undefined,
    signal,
  })

  if (!response.ok) {
    throw await createApiError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}