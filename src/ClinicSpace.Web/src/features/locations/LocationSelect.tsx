import type { ComponentPropsWithRef } from 'react'

import { FormField } from '../../components/ui/FormField'
import { SelectInput } from '../../components/ui/SelectInput'

import type { LocationOption } from '../../types/location'

interface LocationSelectProps
  extends ComponentPropsWithRef<'select'> {
  id: string
  label: string
  placeholder: string
  options: LocationOption[]
  loading?: boolean
  loadError?: boolean
  error?: string
  onRetry?: () => void
}

export function LocationSelect({
  id,
  label,
  placeholder,
  options,
  loading = false,
  loadError = false,
  error,
  onRetry,
  disabled,
  ...props
}: LocationSelectProps) {
  return (
    <FormField
      id={id}
      label={label}
      required
      error={error}
    >
      <SelectInput
        {...props}
        id={id}
        required
        invalid={!!error}
        disabled={disabled || loading || loadError}
        aria-describedby={
          error ? `${id}-error` : undefined
        }
        aria-busy={loading}
      >
        <option value="">
          {loading
            ? 'Loading options...'
            : loadError
              ? 'Unable to load options'
              : placeholder}
        </option>

        {options.map((option) => (
          <option
            key={option.id}
            value={option.id}
          >
            {option.name}
          </option>
        ))}
      </SelectInput>

      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center
            gap-2 text-sm text-nhs-red"
        >
          <span>Unable to load {label.toLowerCase()} options.</span>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="font-semibold underline"
            >
              Retry
            </button>
          )}
        </div>
      )}
    </FormField>
  )
}