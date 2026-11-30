import { Search } from 'lucide-react';

import type { AdminStatusFilter } from './admin-request-filters';

interface AdminRequestFiltersProps {
  search: string;
  status: AdminStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: AdminStatusFilter) => void;
}

export function AdminRequestFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: AdminRequestFiltersProps) {
  const hasActiveFilters =
    search.trim() !== '' || status !== 'All';

  return (
    <div className="rounded-lg border border-nhs-border bg-white p-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex-1">
          <label
            htmlFor="admin-request-search"
            className="mb-2 block text-sm font-semibold"
          >
            Search requests
          </label>

          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-nhs-muted"
            />

            <input
              id="admin-request-search"
              type="search"
              value={search}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              placeholder="Search requester, ID, cost code or location"
              className="w-full rounded-md border border-nhs-border py-3 pl-10 pr-3 text-sm"
            />
          </div>
        </div>

        <div className="md:w-48">
          <label
            htmlFor="admin-request-status"
            className="mb-2 block text-sm font-semibold"
          >
            Status
          </label>

          <select
            id="admin-request-status"
            value={status}
            onChange={(event) =>
              onStatusChange(
                event.target.value as AdminStatusFilter,
              )
            }
            className="w-full rounded-md border border-nhs-border bg-white px-3 py-3 text-sm"
          >
            <option value="All">All statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onStatusChange('All');
            }}
            className="rounded-md px-4 py-3 text-sm font-semibold text-nhs-blue hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}