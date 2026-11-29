import type { ComponentPropsWithRef } from 'react'

interface SelectInputProps
  extends ComponentPropsWithRef<'select'> {
  invalid?: boolean
}

export function SelectInput({
  invalid = false,
  className = '',
  children,
  ...props
}: SelectInputProps) {
  return (
    <select
      {...props}
      aria-invalid={invalid}
      className={`
        block w-full rounded border
        bg-white px-3 py-2.5
        text-nhs-text
        disabled:cursor-not-allowed
        disabled:bg-gray-100
        disabled:text-nhs-muted
        ${
          invalid
            ? 'border-2 border-nhs-red'
            : 'border-nhs-muted'
        }
        ${className}
      `}
    >
      {children}
    </select>
  )
}