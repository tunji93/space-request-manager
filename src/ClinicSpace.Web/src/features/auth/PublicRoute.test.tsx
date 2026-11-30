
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

import { PublicRoute } from './PublicRoute'

import {
  createAuthContext,
  createAuthUser,
} from '../../test/auth-fixtures'

function renderPublicRoute(
  auth: AuthContextValue,
) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route
              path="/login"
              element={<h1>Login page</h1>}
            />
          </Route>

          <Route
            path="/"
            element={<h1>Application home</h1>}
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('PublicRoute', () => {
  it('displays a loading screen during session verification', () => {
    renderPublicRoute(
      createAuthContext({
        isLoading: true,
      }),
    )

    expect(
      screen.getByText('Checking your session...'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Login page'),
    ).not.toBeInTheDocument()
  })

  it('displays an error when authentication is unavailable', () => {
    renderPublicRoute(
      createAuthContext({
        error: new Error('Network error'),
      }),
    )

    expect(
      screen.getByText('Service unavailable'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Login page'),
    ).not.toBeInTheDocument()
  })

  it('retries session verification', async () => {
    const user = userEvent.setup()

    const auth = createAuthContext({
      error: new Error('Network error'),
    })

    renderPublicRoute(auth)

    await user.click(
      screen.getByRole('button', {
        name: /retry|try again/i,
      }),
    )

    expect(
      auth.refreshSession,
    ).toHaveBeenCalledTimes(1)
  })

  it('allows unauthenticated users to access login', () => {
    renderPublicRoute(
      createAuthContext(),
    )

    expect(
      screen.getByText('Login page'),
    ).toBeInTheDocument()
  })

  it('redirects authenticated requesters away from login', async () => {
    renderPublicRoute(
      createAuthContext({
        user: createAuthUser(['Requester']),
      }),
    )

    expect(
      await screen.findByText('Application home'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Login page'),
    ).not.toBeInTheDocument()
  })

  it('redirects authenticated administrators away from login', async () => {
    renderPublicRoute(
      createAuthContext({
        user: createAuthUser(['Admin']),
      }),
    )

    expect(
      await screen.findByText('Application home'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Login page'),
    ).not.toBeInTheDocument()
  })
})
