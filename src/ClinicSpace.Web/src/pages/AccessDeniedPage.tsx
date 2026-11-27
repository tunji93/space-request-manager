import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'

export function AccessDeniedPage() {
  return (
    <main
      className="flex min-h-screen items-center
        justify-center p-6"
    >
      <div
        className="w-full max-w-lg rounded-lg
          border border-nhs-border bg-white
          p-8 text-center"
      >
        <ShieldAlert
          className="mx-auto mb-4 h-14 w-14
            text-nhs-red"
          aria-hidden="true"
        />

        <h1 className="mb-3 text-3xl font-bold">
          Access denied
        </h1>

        <p className="mb-6 text-nhs-muted">
          You do not have permission to access
          this page.
        </p>

        <Link
          to="/"
          className="inline-block rounded bg-nhs-blue
            px-6 py-3 font-semibold text-white
            hover:bg-nhs-dark-blue"
        >
          Return to home
        </Link>
      </div>
    </main>
  )
}