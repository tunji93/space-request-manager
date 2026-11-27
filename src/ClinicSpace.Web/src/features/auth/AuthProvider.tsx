import type { ReactNode } from 'react'

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { AuthContext } from './auth-context'

import {
  login as loginRequest,
  logout as logoutRequest,
  getCurrentUser,
} from './auth-api'

import { ApiError } from '../../lib/api-error'
import { clearCsrfToken } from '../../lib/api-client'

import type {
  AuthUser,
  LoginRequest,
  UserRole,
} from '../../types/auth'

const AUTH_QUERY_KEY = ['auth', 'me'] as const

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const queryClient = useQueryClient()

  const sessionQuery = useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEY,

    queryFn: async ({ signal }) => {
      try {
        return await getCurrentUser(signal)
      } catch (error) {
        if (
          error instanceof ApiError &&
          error.isUnauthorized
        ) {
          clearCsrfToken()
          return null
        }

        throw error
      }
    },

    staleTime: 0,
    retry: false,
  })

  const loginMutation = useMutation({
    mutationFn: loginRequest,
  })

  const logoutMutation = useMutation({
    mutationFn: logoutRequest,
  })

  const user = sessionQuery.data ?? null

  async function login(
    credentials: LoginRequest,
  ): Promise<AuthUser> {
    await queryClient.cancelQueries()

    const authenticatedUser =
      await loginMutation.mutateAsync(credentials)

    await queryClient.cancelQueries()

    queryClient.removeQueries({
      predicate: (query) =>
        query.queryKey[0] !== 'auth',
    })

    queryClient.setQueryData(
      AUTH_QUERY_KEY,
      authenticatedUser,
    )

    return authenticatedUser
  }

  async function logout(): Promise<void> {
    await queryClient.cancelQueries()

    try {
      await logoutMutation.mutateAsync()
    } catch (error) {
      if (
        !(error instanceof ApiError) ||
        !error.isUnauthorized
      ) {
        throw error
      }
    }

    await queryClient.cancelQueries()

    queryClient.removeQueries({
      predicate: (query) =>
        query.queryKey[0] !== 'auth',
    })

    queryClient.setQueryData(
      AUTH_QUERY_KEY,
      null,
    )

    loginMutation.reset()
    logoutMutation.reset()
  }

  async function refreshSession(): Promise<void> {
    await sessionQuery.refetch()
  }

  function hasRole(role: UserRole): boolean {
    return user?.roles.includes(role) ?? false
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading: sessionQuery.isPending,
        isLoggingIn: loginMutation.isPending,
        isLoggingOut: logoutMutation.isPending,
        error: sessionQuery.error,
        login,
        logout,
        refreshSession,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}