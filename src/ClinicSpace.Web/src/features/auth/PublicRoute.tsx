import {
  Navigate,
  Outlet,
} from 'react-router-dom'

import { useAuth } from './use-auth'

import {
  LoadingScreen,
} from '../../components/feedback/LoadingScreen'

import {
  ErrorScreen,
} from '../../components/feedback/ErrorScreen'

export function PublicRoute() {
  const {
    isAuthenticated,
    isLoading,
    error,
    refreshSession,
  } = useAuth()

  if (isLoading) {
    return (
      <LoadingScreen message="Checking your session..." />
    )
  }

  if (error) {
    return (
      <ErrorScreen
        title="Service unavailable"
        message="We could not connect to the application.
          Please try again."
        onRetry={() => void refreshSession()}
      />
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}