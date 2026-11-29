import type { ReactNode } from 'react'

interface FormFieldProps {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: ReactNode
}

export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={id}
        className="block font-semibold"
      >
        {label}

        {required && (
          <span
            className="ml-1 text-nhs-red"
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>

      {hint && (
        <p
          id={`${id}-hint`}
          className="text-sm text-nhs-muted"
        >
          {hint}
        </p>
      )}

      {children}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm font-semibold
            text-nhs-red"
        >
          {error}
        </p>
      )}
    </div>
  )
}