
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  act,
  render,
  screen,
  waitFor,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import { AuthContext } from './auth-context'

import type {
  AuthContextValue,
} from './auth-context'

import type {
  AuthUser,
} from '../../types/auth'

import { LoginForm } from './LoginForm'

import { ApiError } from '../../lib/api-error'

import {
  createAuthContext,
  createAuthUser,
} from '../../test/auth-fixtures'

const credentials = {
  email: 'requester@example.test',
  password: 'TestPassword123!',
}

function renderLoginForm(
  auth: AuthContextValue = createAuthContext(),
) {
  const user = userEvent.setup()

  render(
    <AuthContext.Provider value={auth}>
      <LoginForm />
    </AuthContext.Provider>,
  )

  return {
    user,
    auth,

    email: screen.getByLabelText('Email address'),

    password: screen.getByLabelText('Password', {
      exact: true,
    }),

    submit: screen.getByRole('button', {
      name: 'Sign in',
    }),
  }
}

async function enterCredentials(
  form: ReturnType<typeof renderLoginForm>,
) {
  await form.user.type(
    form.email,
    credentials.email,
  )

  await form.user.type(
    form.password,
    credentials.password,
  )
}

describe('LoginForm', () => {
  describe('initial rendering', () => {
    it('renders the email and password fields', () => {
      const form = renderLoginForm()

      expect(form.email).toBeInTheDocument()

      expect(form.password).toBeInTheDocument()

      expect(form.submit).toBeEnabled()
    })

    it('initialises both fields as empty', () => {
      const form = renderLoginForm()

      expect(form.email).toHaveValue('')

      expect(form.password).toHaveValue('')
    })

    it('hides the password by default', () => {
      const form = renderLoginForm()

      expect(form.password).toHaveAttribute(
        'type',
        'password',
      )
    })

    it('provides appropriate autocomplete attributes', () => {
      const form = renderLoginForm()

      expect(form.email).toHaveAttribute(
        'autocomplete',
        'username',
      )

      expect(form.password).toHaveAttribute(
        'autocomplete',
        'current-password',
      )
    })

    it('does not display an initial server error', () => {
      renderLoginForm()

      expect(
        screen.queryByRole('alert'),
      ).not.toBeInTheDocument()
    })
  })

  describe('password visibility', () => {
    it('reveals the password when requested', async () => {
      const form = renderLoginForm()

      await form.user.type(
        form.password,
        credentials.password,
      )

      await form.user.click(
        screen.getByRole('button', {
          name: 'Show password',
        }),
      )

      expect(form.password).toHaveAttribute(
        'type',
        'text',
      )

      expect(form.password).toHaveValue(
        credentials.password,
      )
    })

    it('hides the password again when requested', async () => {
      const form = renderLoginForm()

      await form.user.click(
        screen.getByRole('button', {
          name: 'Show password',
        }),
      )

      await form.user.click(
        screen.getByRole('button', {
          name: 'Hide password',
        }),
      )

      expect(form.password).toHaveAttribute(
        'type',
        'password',
      )
    })

    it('does not submit the form when toggling visibility', async () => {
      const form = renderLoginForm()

      await enterCredentials(form)

      await form.user.click(
        screen.getByRole('button', {
          name: 'Show password',
        }),
      )

      expect(
        form.auth.login,
      ).not.toHaveBeenCalled()
    })
  })

  describe('client-side validation', () => {
    it('requires an email address', async () => {
      const form = renderLoginForm()

      await form.user.type(
        form.password,
        credentials.password,
      )

      await form.user.click(form.submit)

      expect(
        await screen.findByText(
          'Enter your email address.',
        ),
      ).toBeInTheDocument()

      expect(
        form.auth.login,
      ).not.toHaveBeenCalled()
    })

    it('rejects an invalid email address', async () => {
      const form = renderLoginForm()

      await form.user.type(
        form.email,
        'invalid-email',
      )

      await form.user.type(
        form.password,
        credentials.password,
      )

      await form.user.click(form.submit)

      expect(
        await screen.findByText(
          'Enter a valid email address.',
        ),
      ).toBeInTheDocument()

      expect(
        form.auth.login,
      ).not.toHaveBeenCalled()
    })

    it('requires a password', async () => {
      const form = renderLoginForm()

      await form.user.type(
        form.email,
        credentials.email,
      )

      await form.user.click(form.submit)

      expect(
        await screen.findByText(
          'Enter your password.',
        ),
      ).toBeInTheDocument()

      expect(
        form.auth.login,
      ).not.toHaveBeenCalled()
    })

    it('displays both errors for an empty submission', async () => {
      const form = renderLoginForm()

      await form.user.click(form.submit)

      expect(
        await screen.findByText(
          'Enter your email address.',
        ),
      ).toBeInTheDocument()

      expect(
        screen.getByText(
          'Enter your password.',
        ),
      ).toBeInTheDocument()

      expect(
        form.auth.login,
      ).not.toHaveBeenCalled()
    })

    it('marks invalid fields with accessible error attributes', async () => {
      const form = renderLoginForm()

      await form.user.click(form.submit)

      await screen.findByText(
        'Enter your email address.',
      )

      expect(form.email).toHaveAttribute(
        'aria-invalid',
        'true',
      )

      expect(form.email).toHaveAttribute(
        'aria-describedby',
        'email-error',
      )

      expect(form.password).toHaveAttribute(
        'aria-invalid',
        'true',
      )

      expect(form.password).toHaveAttribute(
        'aria-describedby',
        'password-error',
      )
    })

    it('allows submission after validation errors are corrected', async () => {
      const form = renderLoginForm()

      await form.user.click(form.submit)

      await screen.findByText(
        'Enter your email address.',
      )

      await enterCredentials(form)

      await form.user.click(form.submit)

      await waitFor(() => {
        expect(
          form.auth.login,
        ).toHaveBeenCalledTimes(1)
      })

      expect(
        screen.queryByText(
          'Enter your email address.',
        ),
      ).not.toBeInTheDocument()

      expect(
        screen.queryByText(
          'Enter your password.',
        ),
      ).not.toBeInTheDocument()
    })
  })

  describe('successful authentication', () => {
    it('submits the correct credentials', async () => {
      const form = renderLoginForm()

      await enterCredentials(form)

      await form.user.click(form.submit)

      await waitFor(() => {
        expect(
          form.auth.login,
        ).toHaveBeenCalledWith(credentials)
      })

      expect(
        form.auth.login,
      ).toHaveBeenCalledTimes(1)
    })

    it('preserves whitespace in passwords', async () => {
      const form = renderLoginForm()

      const password = ' TestPassword123! '

      await form.user.type(
        form.email,
        credentials.email,
      )

      await form.user.type(
        form.password,
        password,
      )

      await form.user.click(form.submit)

      await waitFor(() => {
        expect(
          form.auth.login,
        ).toHaveBeenCalledWith({
          email: credentials.email,
          password,
        })
      })
    })

    it('does not display an error after successful authentication', async () => {
      const form = renderLoginForm()

      await enterCredentials(form)

      await form.user.click(form.submit)

      await waitFor(() => {
        expect(
          form.auth.login,
        ).toHaveBeenCalledTimes(1)

        expect(form.submit).toBeEnabled()
      })

      expect(
        screen.queryByRole('alert'),
      ).not.toBeInTheDocument()
    })
  })

  describe('authentication failures', () => {
    it('displays a generic error for invalid credentials', async () => {
      const auth = createAuthContext({
        login: vi.fn().mockRejectedValue(
          new ApiError(
            401,
            'Authentication failed',
          ),
        ),
      })

      const form = renderLoginForm(auth)

      await enterCredentials(form)

      await form.user.click(form.submit)

      expect(
        await screen.findByRole('alert'),
      ).toHaveTextContent(
        'Invalid email address or password.',
      )
    })

    it.each([403, 429, 500, 503])(
      'displays a generic error for HTTP %s',
      async (status) => {
        const auth = createAuthContext({
          login: vi.fn().mockRejectedValue(
            new ApiError(
              status,
              'Internal server information',
            ),
          ),
        })

        const form = renderLoginForm(auth)

        await enterCredentials(form)

        await form.user.click(form.submit)

        expect(
          await screen.findByRole('alert'),
        ).toHaveTextContent(
          'Unable to sign in. Please try again.',
        )

        expect(
          screen.queryByText(
            'Internal server information',
          ),
        ).not.toBeInTheDocument()
      },
    )

    it('handles network failures', async () => {
      const auth = createAuthContext({
        login: vi.fn().mockRejectedValue(
          new TypeError('Failed to fetch'),
        ),
      })

      const form = renderLoginForm(auth)

      await enterCredentials(form)

      await form.user.click(form.submit)

      expect(
        await screen.findByRole('alert'),
      ).toHaveTextContent(
        'Unable to sign in. Please try again.',
      )
    })

    it('re-enables the form after authentication fails', async () => {
      const auth = createAuthContext({
        login: vi.fn().mockRejectedValue(
          new ApiError(401, 'Invalid credentials'),
        ),
      })

      const form = renderLoginForm(auth)

      await enterCredentials(form)

      await form.user.click(form.submit)

      await screen.findByRole('alert')

      await waitFor(() => {
        expect(form.email).toBeEnabled()

        expect(form.password).toBeEnabled()

        expect(form.submit).toBeEnabled()
      })
    })

    it('clears the previous error after a successful retry', async () => {
      const login = vi.fn()
        .mockRejectedValueOnce(
          new ApiError(401, 'Invalid credentials'),
        )
        .mockResolvedValueOnce(
          createAuthUser(),
        )

      const form = renderLoginForm(
        createAuthContext({ login }),
      )

      await enterCredentials(form)

      await form.user.click(form.submit)

      await screen.findByRole('alert')

      await waitFor(() => {
        expect(form.submit).toBeEnabled()
      })

      await form.user.click(form.submit)

      await waitFor(() => {
        expect(login).toHaveBeenCalledTimes(2)

        expect(form.submit).toBeEnabled()

        expect(
          screen.queryByRole('alert'),
        ).not.toBeInTheDocument()
      })
    })
  })

  describe('submission state', () => {
    it('disables the form while authentication is pending', async () => {
      let resolveLogin!: (user: AuthUser) => void

      const pendingLogin = new Promise<AuthUser>(
        (resolve) => {
          resolveLogin = resolve
        },
      )

      const login = vi.fn()
        .mockReturnValue(pendingLogin)

      const form = renderLoginForm(
        createAuthContext({ login }),
      )

      await enterCredentials(form)

      await form.user.click(form.submit)

      try {
        const pendingButton =
          await screen.findByRole('button', {
            name: 'Signing in...',
          })

        expect(pendingButton).toBeDisabled()

        expect(form.email).toBeDisabled()

        expect(form.password).toBeDisabled()

        expect(login).toHaveBeenCalledTimes(1)
      } finally {
        await act(async () => {
          resolveLogin(createAuthUser())
        })
      }

      expect(
        await screen.findByRole('button', {
          name: 'Sign in',
        }),
      ).toBeEnabled()
    })

    it('prevents repeated button submissions while pending', async () => {
      let resolveLogin!: (user: AuthUser) => void

      const pendingLogin = new Promise<AuthUser>(
        (resolve) => {
          resolveLogin = resolve
        },
      )

      const login = vi.fn()
        .mockReturnValue(pendingLogin)

      const form = renderLoginForm(
        createAuthContext({ login }),
      )

      await enterCredentials(form)

      await form.user.click(form.submit)

      try {
        const pendingButton =
          await screen.findByRole('button', {
            name: 'Signing in...',
          })

        await form.user.click(pendingButton)

        await form.user.click(pendingButton)

        expect(login).toHaveBeenCalledTimes(1)
      } finally {
        await act(async () => {
          resolveLogin(createAuthUser())
        })
      }
    })
  })
})
