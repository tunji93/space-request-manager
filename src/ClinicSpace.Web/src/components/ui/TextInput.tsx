import type { ComponentPropsWithRef } from 'react'

interface TextInputProps
  extends ComponentPropsWithRef<'input'> {
  invalid?: boolean
}

export function TextInput({
  invalid = false,
  className = '',
  ...props
}: TextInputProps) {
  return (
    <input
      {...props}
      aria-invalid={invalid}
      className={`
        block w-full rounded border
        bg-white px-3 py-2.5
        text-nhs-text
        placeholder:text-nhs-muted
        disabled:cursor-not-allowed
        disabled:bg-gray-100
        read-only:bg-gray-100
        ${
          invalid
            ? 'border-2 border-nhs-red'
            : 'border-nhs-muted'
        }
        ${className}
      `}
    />
  )
}