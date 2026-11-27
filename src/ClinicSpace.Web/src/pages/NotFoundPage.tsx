import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main
      className="flex min-h-screen items-center
        justify-center p-6"
    >
      <div className="max-w-lg text-center">
        <p className="mb-2 text-6xl font-bold text-nhs-blue">
          404
        </p>

        <h1 className="mb-3 text-3xl font-bold">
          Page not found
        </h1>

        <p className="mb-6 text-nhs-muted">
          The page you are looking for does not
          exist or may have been moved.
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