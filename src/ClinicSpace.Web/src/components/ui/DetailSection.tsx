import type { ReactNode } from 'react'

interface DetailSectionProps {
  title: string
  children: ReactNode
}

export function DetailSection({
  title,
  children,
}: DetailSectionProps) {
  return (
    <section
      className="rounded-lg border
        border-nhs-border bg-white"
    >
      <div
        className="border-b border-nhs-border
          px-5 py-4"
      >
        <h2 className="text-lg font-bold">
          {title}
        </h2>
      </div>

      <dl
        className="grid grid-cols-1 gap-6 p-5
          sm:grid-cols-2"
      >
        {children}
      </dl>
    </section>
  )
}