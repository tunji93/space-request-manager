import {
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom'

import { useAuth } from './use-auth'
import type { UserRole } from '../../types/auth'

import {
  LoadingScreen,
} from '../../components/feedback/LoadingScreen'

import {
  ErrorScreen,
} from '../../components/feedback/ErrorScreen'

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const {
    user,
    isLoading,
    error,
    refreshSession,
  } = useAuth()

  const location = useLocation()

  if (isLoading) {
    return (
      <LoadingScreen message="Checking your session..." />
    )
  }

  if (error) {
    return (
      <ErrorScreen
        title="Unable to verify your session"
        message="Please check your connection and try again."
        onRetry={() => void refreshSession()}
      />
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    )
  }

  if (
    allowedRoles &&
    !allowedRoles.some((role) =>
      user.roles.includes(role),
    )
  ) {
    return <Navigate to="/access-denied" replace />
  }

  return <Outlet />
}