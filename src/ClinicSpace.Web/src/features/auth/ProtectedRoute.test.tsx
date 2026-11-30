
import {
  describe,
  expect,
  it,
} from 'vitest'

import {
  render,
  screen,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import { AuthContext } from './auth-context'

import type {
  AuthContextValue,
} from './auth-context'

import { ProtectedRoute } from './ProtectedRoute'

import type {
  UserRole,
} from '../../types/auth'

import {
  createAuthContext,
  createAuthUser,
} from '../../test/auth-fixtures'

function LoginDestination() {
  const location = useLocation()

  return (
    <>
      <h1>Login page</h1>

      <p>
        Return path: {location.state?.from}
      </p>
    </>
  )
}

function renderProtectedRoute(
  auth: AuthContextValue,
  allowedRoles?: UserRole[],
) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            element={
              <ProtectedRoute
                allowedRoles={allowedRoles}
              />
            }
          >
            <Route
              path="/protected"
              element={<h1>Protected content</h1>}
            />
          </Route>

          <Route
            path="/login"
            element={<LoginDestination />}
          />

          <Route
            path="/access-denied"
            element={<h1>Access denied</h1>}
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('ProtectedRoute', () => {
  it('displays a loading screen while checking the session', () => {
    renderProtectedRoute(
      createAuthContext({
        isLoading: true,
      }),
    )

    expect(
      screen.getByText('Checking your session...'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Protected content'),
    ).not.toBeInTheDocument()
  })

  it('displays an error when session verification fails', () => {
    renderProtectedRoute(
      createAuthContext({
        error: new Error('Network error'),
      }),
    )

    expect(
      screen.getByText('Unable to verify your session'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Protected content'),
    ).not.toBeInTheDocument()
  })

  it('retries session verification when requested', async () => {
    const user = userEvent.setup()

    const auth = createAuthContext({
      error: new Error('Network error'),
    })

    renderProtectedRoute(auth)

    await user.click(
      screen.getByRole('button', {
        name: /retry|try again/i,
      }),
    )

    expect(
      auth.refreshSession,
    ).toHaveBeenCalledTimes(1)
  })

  it('redirects unauthenticated users to login', async () => {
    renderProtectedRoute(
      createAuthContext(),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Login page',
      }),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Protected content'),
    ).not.toBeInTheDocument()
  })

  it('preserves the originally requested pathname', async () => {
    renderProtectedRoute(
      createAuthContext(),
    )

    expect(
      await screen.findByText(
        'Return path: /protected',
      ),
    ).toBeInTheDocument()
  })

  it('allows an authenticated requester into requester routes', () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Requester']),
      }),
      ['Requester'],
    )

    expect(
      screen.getByText('Protected content'),
    ).toBeInTheDocument()
  })

  it('allows an authenticated administrator into admin routes', () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Admin']),
      }),
      ['Admin'],
    )

    expect(
      screen.getByText('Protected content'),
    ).toBeInTheDocument()
  })

  it('denies requester access to admin routes', async () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Requester']),
      }),
      ['Admin'],
    )

    expect(
      await screen.findByText('Access denied'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Protected content'),
    ).not.toBeInTheDocument()
  })

  it('denies administrator access to requester routes', async () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Admin']),
      }),
      ['Requester'],
    )

    expect(
      await screen.findByText('Access denied'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Protected content'),
    ).not.toBeInTheDocument()
  })

  it('allows access when any permitted role matches', () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Requester']),
      }),
      ['Admin', 'Requester'],
    )

    expect(
      screen.getByText('Protected content'),
    ).toBeInTheDocument()
  })

  it('denies access to users without an allowed role', async () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser([]),
      }),
      ['Requester'],
    )

    expect(
      await screen.findByText('Access denied'),
    ).toBeInTheDocument()
  })

  it('allows authenticated access without role restrictions', () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Requester']),
      }),
    )

    expect(
      screen.getByText('Protected content'),
    ).toBeInTheDocument()
  })

  it('denies access when the allowed role list is empty', async () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Admin']),
      }),
      [],
    )

    expect(
      await screen.findByText('Access denied'),
    ).toBeInTheDocument()
  })

  it('prioritises session loading over existing user information', () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Requester']),
        isLoading: true,
      }),
      ['Requester'],
    )

    expect(
      screen.getByText('Checking your session...'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Protected content'),
    ).not.toBeInTheDocument()
  })

  it('does not expose protected content during a session error', () => {
    renderProtectedRoute(
      createAuthContext({
        user: createAuthUser(['Requester']),
        error: new Error('Session verification failed'),
      }),
      ['Requester'],
    )

    expect(
      screen.getByText('Unable to verify your session'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Protected content'),
    ).not.toBeInTheDocument()
  })
})
