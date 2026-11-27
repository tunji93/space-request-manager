import { useState } from 'react'
import { LogOut, UserCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../features/auth/use-auth'

export function AppHeader() {
  const { user, logout, isLoggingOut } = useAuth()
  const navigate = useNavigate()

  const [logoutError, setLogoutError] =
    useState<string | null>(null)

  async function handleLogout() {
    setLogoutError(null)

    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      setLogoutError(
        'Unable to sign out. Please try again.',
      )
    }
  }

  return (
    <header className="bg-nhs-blue text-white">
      <div
        className="mx-auto flex max-w-7xl flex-wrap
          items-center justify-between gap-4 px-4 py-5
          sm:px-6 lg:px-8"
      >
        <Link to="/" className="flex items-center gap-4">
          <span
            className="bg-white px-3 py-1 text-xl
              font-bold text-nhs-blue"
          >
            MPFT
          </span>

          <div>
            <span className="block text-xl font-bold">
              Clinic Space
            </span>

            <span className="text-sm text-blue-100">
              Clinical space booking
            </span>
          </div>
        </Link>

        {user && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <UserCircle
                className="h-7 w-7"
                aria-hidden="true"
              />

              <div>
                <p className="text-sm font-semibold">
                  {user.fullName}
                </p>

                <p className="text-xs text-blue-100">
                  {user.roles.join(', ')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className="flex items-center gap-2 rounded
                border border-white/50 px-3 py-2 text-sm
                hover:bg-white/10 disabled:opacity-50"
            >
              <LogOut
                className="h-4 w-4"
                aria-hidden="true"
              />

              {isLoggingOut
                ? 'Signing out...'
                : 'Sign out'}
            </button>
          </div>
        )}
      </div>

      {logoutError && (
        <p
          role="alert"
          className="bg-nhs-red px-4 py-3 text-center"
        >
          {logoutError}
        </p>
      )}
    </header>
  )
}