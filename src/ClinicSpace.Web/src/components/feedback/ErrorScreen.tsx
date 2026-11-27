import { AlertCircle } from 'lucide-react'

interface ErrorScreenProps {
  title: string
  message: string
  onRetry?: () => void
}

export function ErrorScreen({
  title,
  message,
  onRetry,
}: ErrorScreenProps) {
  return (
    <main
      className="flex min-h-screen items-center
        justify-center bg-nhs-background p-6"
    >
      <div
        className="w-full max-w-md rounded-lg
          border border-nhs-border bg-white p-8 text-center"
      >
        <AlertCircle
          className="mx-auto mb-4 h-12 w-12 text-nhs-red"
          aria-hidden="true"
        />

        <h1 className="mb-3 text-2xl font-bold">
          {title}
        </h1>

        <p className="mb-6 text-nhs-muted">
          {message}
        </p>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded bg-nhs-blue px-6 py-3
              font-semibold text-white
              hover:bg-nhs-dark-blue"
          >
            Try again
          </button>
        )}
      </div>
    </main>
  )
}