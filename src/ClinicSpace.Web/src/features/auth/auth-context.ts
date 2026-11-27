import { createContext } from 'react'

import type {
  AuthUser,
  LoginRequest,
  UserRole,
} from '../../types/auth'

export interface AuthContextValue {
  user: AuthUser | null

  isAuthenticated: boolean
  isLoading: boolean
  isLoggingIn: boolean
  isLoggingOut: boolean

  error: Error | null

  login: (credentials: LoginRequest) => Promise<AuthUser>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>

  hasRole: (role: UserRole) => boolean
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(undefined)