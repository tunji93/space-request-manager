import type { ProblemDetails } from '../types/api'

export class ApiError extends Error {
  readonly status: number
  readonly problem?: ProblemDetails
  readonly errors?: Record<string, string[]>

  constructor(
    status: number,
    message: string,
    problem?: ProblemDetails,
    errors?: Record<string, string[]>,
  ) {
    super(message)

    this.name = 'ApiError'
    this.status = status
    this.problem = problem
    this.errors = errors
  }

  get isUnauthorized(): boolean {
    return this.status === 401
  }

  get isForbidden(): boolean {
    return this.status === 403
  }

  get isValidationError(): boolean {
    return this.status === 400 && !!this.errors
  }

  get isConflict(): boolean {
    return this.status === 409
  }
}