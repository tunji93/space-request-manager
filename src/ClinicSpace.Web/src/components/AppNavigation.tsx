import { NavLink } from 'react-router-dom'

import {
  ClipboardList,
  PlusCircle,
  LayoutDashboard,
} from 'lucide-react'

import { useAuth } from '../features/auth/use-auth'

export function AppNavigation() {
  const { hasRole } = useAuth()

  function linkClass({
    isActive,
  }: {
    isActive: boolean
  }) {
    return [
      'flex items-center gap-2 border-b-4 px-4 py-3',
      'text-sm font-semibold transition-colors',
      isActive
        ? 'border-white bg-white/10 text-white'
        : 'border-transparent text-blue-100 hover:bg-white/10',
    ].join(' ')
  }

  return (
    <nav
      aria-label="Main navigation"
      className="bg-nhs-dark-blue"
    >
      <div
        className="mx-auto flex max-w-7xl flex-wrap
          px-4 sm:px-6 lg:px-8"
      >
        {hasRole('Requester') && (
          <>
            <NavLink
              to="/requests"
              end
              className={linkClass}
            >
              <ClipboardList
                className="h-4 w-4"
                aria-hidden="true"
              />

              My Requests
            </NavLink>

            <NavLink
              to="/requests/new"
              className={linkClass}
            >
              <PlusCircle
                className="h-4 w-4"
                aria-hidden="true"
              />

              Create Request
            </NavLink>
          </>
        )}

        {hasRole('Admin') && (
          <NavLink
            to="/admin/requests"
            className={linkClass}
          >
            <LayoutDashboard
              className="h-4 w-4"
              aria-hidden="true"
            />

            Manage Requests
          </NavLink>
        )}
      </div>
    </nav>
  )
}