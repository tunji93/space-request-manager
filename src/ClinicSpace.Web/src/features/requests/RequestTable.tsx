import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

import type {
  SpaceRequestSummary,
} from '../../types/request'

import {
  StatusBadge,
} from '../../components/ui/StatusBadge'

import {
  formatDateTime,
} from '../../utils/date'

interface RequestTableProps {
  requests: SpaceRequestSummary[]
}

export function RequestTable({
  requests,
}: RequestTableProps) {
  return (
    <div
      className="overflow-x-auto"
      role="region"
      aria-label="Clinical space requests table"
      tabIndex={0}
    >
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Your clinical space requests
        </caption>

        <thead
          className="border-b border-nhs-border
            bg-nhs-background"
        >
          <tr>
            <th scope="col" className="px-4 py-3">
              Reference
            </th>

            <th scope="col" className="px-4 py-3">
              Location
            </th>

            <th scope="col" className="px-4 py-3">
              Booking period (UK time)
            </th>

            <th scope="col" className="px-4 py-3">
              Status
            </th>

            <th scope="col" className="px-4 py-3">
              Action
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-nhs-border">
          {requests.map((request) => (
            <tr
              key={request.id}
              className="hover:bg-gray-50"
            >
              <th
                scope="row"
                className="whitespace-nowrap
                  px-4 py-4 align-top font-semibold"
              >
                #{request.id}
              </th>

              <td className="px-4 py-4 align-top">
                <p className="font-semibold">
                  {request.buildingName}
                </p>

                <p className="mt-1 text-nhs-muted">
                  {request.siteName}
                </p>

                <p className="text-nhs-muted">
                  {request.regionName}
                </p>
              </td>

              <td
                className="whitespace-nowrap
                  px-4 py-4 align-top"
              >
                <p>
                  <span className="font-semibold">
                    From:{' '}
                  </span>

                  {formatDateTime(
                    request.startDateTime,
                  )}
                </p>

                <p className="mt-1">
                  <span className="font-semibold">
                    To:{' '}
                  </span>

                  {formatDateTime(
                    request.endDateTime,
                  )}
                </p>
              </td>

              <td className="px-4 py-4 align-top">
                <StatusBadge status={request.status} />
              </td>

              <td className="px-4 py-4 align-top">
                <Link
                  to={`/requests/${request.id}`}
                  aria-label={
                    `View request ${request.id}`
                  }
                  className="inline-flex items-center
                    gap-1 whitespace-nowrap
                    font-semibold text-nhs-blue
                    underline hover:text-nhs-dark-blue"
                >
                  View details

                  <ChevronRight
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}