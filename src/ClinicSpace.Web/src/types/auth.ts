export type UserRole = 'Admin' | 'Requester'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  roles: UserRole[]
}

export interface LoginRequest {
  email: string
  password: string
}

export interface CsrfTokenResponse {
  token: string
}