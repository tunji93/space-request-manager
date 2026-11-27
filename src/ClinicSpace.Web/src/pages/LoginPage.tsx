import { CalendarDays } from 'lucide-react'

import { AppHeader } from '../components/AppHeader'
import { AppFooter } from '../components/AppFooter'
import { LoginForm } from '../features/auth/LoginForm'

export function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />

      <main
        className="flex flex-1 items-center
          justify-center px-4 py-12"
      >
        <section
          aria-labelledby="login-heading"
          className="w-full max-w-md rounded-lg
            border border-nhs-border bg-white
            p-6 shadow-sm sm:p-8"
        >
          <div
            className="mb-5 flex h-12 w-12
              items-center justify-center rounded-lg
              bg-blue-50 text-nhs-blue"
          >
            <CalendarDays
              className="h-7 w-7"
              aria-hidden="true"
            />
          </div>

          <h1
            id="login-heading"
            className="mb-2 text-3xl font-bold"
          >
            Sign in
          </h1>

          <p className="mb-8 text-nhs-muted">
            Sign in to manage your clinical space
            bookings.
          </p>

          <LoginForm />

          <div
            className="mt-8 border-t
              border-nhs-border pt-5"
          >
            <p
              className="text-center text-sm
                text-nhs-muted"
            >
              For authorised staff only
            </p>
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  )
}