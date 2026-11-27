import { Navigate } from 'react-router-dom'

import { useAuth } from './use-auth'

import {
  LoadingScreen,
} from '../../components/feedback/LoadingScreen'

import {
  ErrorScreen,
} from '../../components/feedback/ErrorScreen'

export function RoleRedirect() {
  const {
    user,
    isLoading,
    error,
    refreshSession,
    hasRole,
  } = useAuth()

  if (isLoading) {
    return (
      <LoadingScreen message="Checking your session..." />
    )
  }

  if (error) {
    return (
      <ErrorScreen
        title="Unable to connect"
        message="We could not verify your session.
          Please try again."
        onRetry={() => void refreshSession()}
      />
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (hasRole('Admin')) {
    return <Navigate to="/admin/requests" replace />
  }

  if (hasRole('Requester')) {
    return <Navigate to="/requests" replace />
  }

  return <Navigate to="/access-denied" replace />
}