import { Search } from 'lucide-react'

import type {
  RequestStatus,
} from '../../types/request'

export type StatusFilter = 'All' | RequestStatus

interface RequestFiltersProps {
  search: string
  status: StatusFilter
  onSearchChange: (value: string) => void
  onStatusChange: (value: StatusFilter) => void
}

export function RequestFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: RequestFiltersProps) {
  return (
    <div
      className="flex flex-col gap-4
        sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label
          htmlFor="request-search"
          className="mb-2 block text-sm font-semibold"
        >
          Search requests
        </label>

        <div className="relative">
          <Search
            className="absolute left-3 top-1/2
              h-5 w-5 -translate-y-1/2
              text-nhs-muted"
            aria-hidden="true"
          />

          <input
            id="request-search"
            type="search"
            value={search}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            placeholder="Search by reference or location"
            className="w-full rounded border
              border-nhs-muted bg-white
              py-3 pl-10 pr-4"
          />
        </div>
      </div>

      <div className="sm:w-48">
        <label
          htmlFor="request-status"
          className="mb-2 block text-sm font-semibold"
        >
          Status
        </label>

        <select
          id="request-status"
          value={status}
          onChange={(event) =>
            onStatusChange(
              event.target.value as StatusFilter,
            )
          }
          className="w-full rounded border
            border-nhs-muted bg-white px-3 py-3"
        >
          <option value="All">All statuses</option>
          <option value="Submitted">Submitted</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {(search || status !== 'All') && (
        <button
          type="button"
          onClick={() => {
            onSearchChange('')
            onStatusChange('All')
          }}
          className="px-3 py-3 font-semibold
            text-nhs-blue underline"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}