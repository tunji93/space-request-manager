import { AlertCircle } from 'lucide-react'

interface InlineErrorProps {
  title: string
  message: string
  onRetry?: () => void
}

export function InlineError({
  title,
  message,
  onRetry,
}: InlineErrorProps) {
  return (
    <div
      role="alert"
      className="rounded border border-nhs-red
        bg-red-50 p-5"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-6 w-6 shrink-0
            text-nhs-red"
          aria-hidden="true"
        />

        <div>
          <h2 className="font-bold text-nhs-red">
            {title}
          </h2>

          <p className="mt-1 text-sm text-nhs-text">
            {message}
          </p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 rounded border
                border-nhs-blue bg-white
                px-4 py-2 font-semibold
                text-nhs-blue hover:bg-blue-50"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}