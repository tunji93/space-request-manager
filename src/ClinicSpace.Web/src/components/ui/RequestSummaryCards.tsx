import {
  ClipboardList,
  Clock,
  CircleCheck,
  CircleX,
} from 'lucide-react'

import type {
  RequestStatus,
} from '../../types/request'

interface RequestSummaryCardsProps {
  requests: ReadonlyArray<{
    status: RequestStatus
  }>
}

export function RequestSummaryCards({
  requests,
}: RequestSummaryCardsProps) {
  const counts = requests.reduce(
    (result, request) => {
      result[request.status]++
      return result
    },
    {
      Submitted: 0,
      Accepted: 0,
      Rejected: 0,
    },
  )

  const cards = [
    {
      label: 'Total requests',
      count: requests.length,
      icon: ClipboardList,
      iconClass: 'bg-gray-100 text-nhs-muted',
    },
    {
      label: 'Submitted',
      count: counts.Submitted,
      icon: Clock,
      iconClass: 'bg-blue-100 text-nhs-blue',
    },
    {
      label: 'Accepted',
      count: counts.Accepted,
      icon: CircleCheck,
      iconClass: 'bg-green-100 text-nhs-green',
    },
    {
      label: 'Rejected',
      count: counts.Rejected,
      icon: CircleX,
      iconClass: 'bg-red-100 text-nhs-red',
    },
  ]

  return (
    <section
      aria-label="Request summary"
      className="grid grid-cols-2 gap-4
        lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon

        return (
          <div
            key={card.label}
            className="rounded-lg border
              border-nhs-border bg-white p-5"
          >
            <div
              className="mb-4 flex items-center
                justify-between gap-2"
            >
              <p className="text-sm text-nhs-muted">
                {card.label}
              </p>

              <div
                className={`rounded-lg p-2
                  ${card.iconClass}`}
              >
                <Icon
                  className="h-5 w-5"
                  aria-hidden="true"
                />
              </div>
            </div>

            <p className="text-3xl font-bold">
              {card.count}
            </p>
          </div>
        )
      })}
    </section>
  )
}