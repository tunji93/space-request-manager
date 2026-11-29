import type { ReactNode } from 'react'

interface DetailFieldProps {
  label: string
  value: ReactNode
  fullWidth?: boolean
}

export function DetailField({
  label,
  value,
  fullWidth = false,
}: DetailFieldProps) {
  return (
    <div
      className={`min-w-0 ${
        fullWidth ? 'sm:col-span-2' : ''
      }`}
    >
      <dt className="mb-1 text-sm text-nhs-muted">
        {label}
      </dt>

      <dd
        className="break-words whitespace-pre-wrap
          font-medium text-nhs-text"
      >
        {value ?? 'Not provided'}
      </dd>
    </div>
  )
}