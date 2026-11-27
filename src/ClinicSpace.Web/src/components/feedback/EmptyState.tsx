import type { ReactNode } from 'react'
import { ClipboardList } from 'lucide-react'

interface EmptyStateProps {
  title: string
  message: string
  action?: ReactNode
}

export function EmptyState({
  title,
  message,
  action,
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center
        px-6 py-12 text-center"
    >
      <div
        className="mb-4 flex h-16 w-16
          items-center justify-center rounded-full
          bg-nhs-background"
      >
        <ClipboardList
          className="h-8 w-8 text-nhs-muted"
          aria-hidden="true"
        />
      </div>

      <h2 className="mb-2 text-xl font-bold">
        {title}
      </h2>

      <p className="max-w-md text-nhs-muted">
        {message}
      </p>

      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  )
}