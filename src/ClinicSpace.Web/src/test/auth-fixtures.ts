
import { vi } from 'vitest'

import type {
  AuthUser,
  UserRole,
} from '../types/auth'

import type {
  AuthContextValue,
} from '../features/auth/auth-context'

export function createAuthUser(
  roles: UserRole[] = ['Requester'],
): AuthUser {
  return {
    id: 'test-user-1',
    fullName: 'Test User',
    email: 'user@example.test',
    roles,
  }
}

export function createAuthContext(
  overrides: Partial<AuthContextValue> = {},
): AuthContextValue {
  const user = overrides.user ?? null

  return {
    user,

    isAuthenticated: user !== null,

    isLoading: false,

    isLoggingIn: false,

    isLoggingOut: false,

    error: null,

    login: vi.fn().mockResolvedValue(
      user ?? createAuthUser(),
    ),

    logout: vi.fn().mockResolvedValue(undefined),

    refreshSession: vi.fn().mockResolvedValue(undefined),

    hasRole: (role: UserRole) =>
      user?.roles.includes(role) ?? false,

    ...overrides,
  }
}
