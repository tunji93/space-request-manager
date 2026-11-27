import {
  apiRequest,
  clearCsrfToken,
} from '../../lib/api-client'

import type {
  AuthUser,
  LoginRequest,
} from '../../types/auth'

export async function login(
  credentials: LoginRequest,
): Promise<AuthUser> {
  clearCsrfToken()

  const user = await apiRequest<AuthUser>(
    '/auth/login',
    {
      method: 'POST',
      body: credentials,
    },
  )

  clearCsrfToken()

  return user
}

export async function logout(): Promise<void> {
  try {
    await apiRequest<void>('/auth/logout', {
      method: 'POST',
    })
  } finally {
    clearCsrfToken()
  }
}

export function getCurrentUser(
  signal?: AbortSignal,
): Promise<AuthUser> {
  return apiRequest<AuthUser>('/auth/me', {
    signal,
  })
}