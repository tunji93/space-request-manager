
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
} from 'react-router-dom'

import { AuthContext } from './auth-context'

import type {
  AuthContextValue,
} from './auth-context'

import { RoleRedirect } from './RoleRedirect'

import {
  createAuthContext,
  createAuthUser,
} from '../../test/auth-fixtures'

function renderRoleRedirect(
  auth: AuthContextValue,
) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={<RoleRedirect />}
          />

          <Route
            path="/login"
            element={<h1>Login page</h1>}
          />

          <Route
            path="/requests"
            element={<h1>Requester dashboard</h1>}
          />

          <Route
            path="/admin/requests"
            element={<h1>Administrator dashboard</h1>}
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

describe('RoleRedirect', () => {
  it('displays loading while checking authentication', () => {
    renderRoleRedirect(
      createAuthContext({
        isLoading: true,
      }),
    )

    expect(
      screen.getByText('Checking your session...'),
    ).toBeInTheDocument()
  })

  it('displays an error when session verification fails', () => {
    renderRoleRedirect(
      createAuthContext({
        error: new Error('Network error'),
      }),
    )

    expect(
      screen.getByText('Unable to connect'),
    ).toBeInTheDocument()
  })

  it('allows the user to retry session verification', async () => {
    const user = userEvent.setup()

    const auth = createAuthContext({
      error: new Error('Network error'),
    })

    renderRoleRedirect(auth)

    await user.click(
      screen.getByRole('button', {
        name: /retry|try again/i,
      }),
    )

    expect(
      auth.refreshSession,
    ).toHaveBeenCalledTimes(1)
  })

  it('redirects anonymous users to login', async () => {
    renderRoleRedirect(
      createAuthContext(),
    )

    expect(
      await screen.findByText('Login page'),
    ).toBeInTheDocument()
  })

  it('redirects requesters to the requester dashboard', async () => {
    renderRoleRedirect(
      createAuthContext({
        user: createAuthUser(['Requester']),
      }),
    )

    expect(
      await screen.findByText('Requester dashboard'),
    ).toBeInTheDocument()
  })

  it('redirects administrators to the admin dashboard', async () => {
    renderRoleRedirect(
      createAuthContext({
        user: createAuthUser(['Admin']),
      }),
    )

    expect(
      await screen.findByText('Administrator dashboard'),
    ).toBeInTheDocument()
  })

  it('denies access to users without a recognised role', async () => {
    renderRoleRedirect(
      createAuthContext({
        user: createAuthUser([]),
      }),
    )

    expect(
      await screen.findByText('Access denied'),
    ).toBeInTheDocument()
  })

  it('prioritises the administrator dashboard for dual-role users', async () => {
    renderRoleRedirect(
      createAuthContext({
        user: createAuthUser([
          'Requester',
          'Admin',
        ]),
      }),
    )

    expect(
      await screen.findByText('Administrator dashboard'),
    ).toBeInTheDocument()
  })
})
