import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import { useAuth } from './use-auth'
import { ApiError } from '../../lib/api-error'

import {
  loginSchema,
  type LoginFormValues,
} from './login-schema'

export function LoginForm() {
  const { login } = useAuth()

  const [showPassword, setShowPassword] =
    useState(false)

  const [serverError, setServerError] =
    useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(
    values: LoginFormValues,
  ) {
    setServerError(null)

    try {
      await login(values)
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.isUnauthorized
      ) {
        setServerError(
          'Invalid email address or password.',
        )
      } else {
        setServerError(
          'Unable to sign in. Please try again.',
        )
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded
            border border-nhs-red bg-red-50
            p-4 text-sm text-nhs-red"
        >
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />

          <p>{serverError}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block font-semibold"
        >
          Email address
        </label>

        <input
          id="email"
          type="email"
          autoComplete="username"
          disabled={isSubmitting}
          aria-invalid={!!errors.email}
          aria-describedby={
            errors.email ? 'email-error' : undefined
          }
          {...register('email')}
          className={`w-full rounded border
            bg-white px-4 py-3
            disabled:bg-gray-100
            ${
              errors.email
                ? 'border-nhs-red'
                : 'border-nhs-muted'
            }`}
        />

        {errors.email && (
          <p
            id="email-error"
            className="mt-2 text-sm text-nhs-red"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block font-semibold"
        >
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            disabled={isSubmitting}
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password
                ? 'password-error'
                : undefined
            }
            {...register('password')}
            className={`w-full rounded border
              bg-white px-4 py-3 pr-12
              disabled:bg-gray-100
              ${
                errors.password
                  ? 'border-nhs-red'
                  : 'border-nhs-muted'
              }`}
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword((current) => !current)
            }
            aria-label={
              showPassword
                ? 'Hide password'
                : 'Show password'
            }
            className="absolute inset-y-0 right-0
              flex items-center px-3 text-nhs-muted"
          >
            {showPassword ? (
              <EyeOff
                className="h-5 w-5"
                aria-hidden="true"
              />
            ) : (
              <Eye
                className="h-5 w-5"
                aria-hidden="true"
              />
            )}
          </button>
        </div>

        {errors.password && (
          <p
            id="password-error"
            className="mt-2 text-sm text-nhs-red"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center
          justify-center gap-2 rounded
          bg-nhs-blue px-4 py-3 font-semibold
          text-white hover:bg-nhs-dark-blue
          disabled:cursor-not-allowed
          disabled:opacity-60"
      >
        {isSubmitting && (
          <LoaderCircle
            className="h-5 w-5 animate-spin"
            aria-hidden="true"
          />
        )}

        {isSubmitting ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  )
}