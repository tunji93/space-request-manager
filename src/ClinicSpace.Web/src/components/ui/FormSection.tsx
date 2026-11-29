import type { ReactNode } from 'react'

interface FormSectionProps {
  title: string
  description?: string
  children: ReactNode
}

export function FormSection({
  title,
  description,
  children,
}: FormSectionProps) {
  return (
    <section
      className="rounded-lg border
        border-nhs-border bg-white"
    >
      <div
        className="border-b border-nhs-border
          px-6 py-4"
      >
        <h2 className="text-xl font-bold">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-nhs-muted">
            {description}
          </p>
        )}
      </div>

      <div className="space-y-6 p-6">
        {children}
      </div>
    </section>
  )
}