import { LoaderCircle } from 'lucide-react'

interface LoadingScreenProps {
  message?: string
}

export function LoadingScreen({
  message = 'Loading...',
}: LoadingScreenProps) {
  return (
    <div
      className="flex min-h-screen flex-col items-center
        justify-center gap-4 bg-nhs-background"
      role="status"
    >
      <LoaderCircle
        className="h-10 w-10 animate-spin text-nhs-blue"
        aria-hidden="true"
      />

      <p className="text-nhs-muted">
        {message}
      </p>
    </div>
  )
}