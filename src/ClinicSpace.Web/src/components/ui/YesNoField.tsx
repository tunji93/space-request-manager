import type {
  UseFormRegisterReturn,
} from 'react-hook-form'

interface YesNoFieldProps {
  id: string
  label: string
  registration: UseFormRegisterReturn
  error?: string
  disabled?: boolean
}

export function YesNoField({
  id,
  label,
  registration,
  error,
  disabled = false,
}: YesNoFieldProps) {
  return (
    <fieldset
      disabled={disabled}
      aria-describedby={
        error ? `${id}-error` : undefined
      }
      className="space-y-3"
    >
      <legend className="font-semibold">
        {label}

        <span
          className="ml-1 text-nhs-red"
          aria-hidden="true"
        >
          *
        </span>
      </legend>

      <div className="flex gap-6">
        {[
          { value: 'yes', label: 'Yes' },
          { value: 'no', label: 'No' },
        ].map((option) => (
          <label
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            className="inline-flex cursor-pointer
              items-center gap-3"
          >
            <input
              {...registration}
              id={`${id}-${option.value}`}
              type="radio"
              value={option.value}
              required
              aria-invalid={!!error}
              aria-describedby={
                error ? `${id}-error` : undefined
              }
              className="h-5 w-5 accent-nhs-blue"
            />

            <span>{option.label}</span>
          </label>
        ))}
      </div>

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
    </fieldset>
  )
}