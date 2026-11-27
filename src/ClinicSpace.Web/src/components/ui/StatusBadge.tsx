import {
  Clock,
  CircleCheck,
  CircleX,
} from 'lucide-react'

import type {
  RequestStatus,
} from '../../types/request'

interface StatusBadgeProps {
  status: RequestStatus
}

const statusConfig = {
  Submitted: {
    icon: Clock,
    className:
      'bg-blue-100 text-blue-900',
  },

  Accepted: {
    icon: CircleCheck,
    className:
      'bg-green-100 text-green-900',
  },

  Rejected: {
    icon: CircleX,
    className:
      'bg-red-100 text-red-900',
  },
} as const

export function StatusBadge({
  status,
}: StatusBadgeProps) {
  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center
        gap-1.5 whitespace-nowrap rounded
        px-2.5 py-1 text-xs font-semibold
        ${config.className}`}
    >
      <Icon
        className="h-3.5 w-3.5"
        aria-hidden="true"
      />

      {status}
    </span>
  )
}