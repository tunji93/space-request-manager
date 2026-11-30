import { useState } from 'react';
import {
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';

import { RequestSummaryCards } from '../components/ui/RequestSummaryCards';

import { EmptyState } from '../components/feedback/EmptyState';
import { InlineError } from '../components/feedback/InlineError';

import { AdminRequestFilters } from '../features/admin/AdminRequestFilters';
import { AdminRequestTable } from '../features/admin/AdminRequestTable';

import {
  filterAdminRequests,
  type AdminStatusFilter,
} from '../features/admin/admin-request-filters';

import { useAdminRequests } from '../features/admin/use-admin-requests';

export function ManageRequestsPage() {
  const [search, setSearch] = useState('');

  const [status, setStatus] =
    useState<AdminStatusFilter>('All');

  const requestsQuery = useAdminRequests();

  const requests = requestsQuery.data ?? [];

  const filteredRequests = filterAdminRequests(
    requests,
    search,
    status,
  );

  function clearFilters() {
    setSearch('');
    setStatus('All');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-nhs-text">
            Manage Requests
          </h1>

          <p className="mt-2 text-nhs-muted">
            Review and manage clinical space booking requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void requestsQuery.refetch();
          }}
          disabled={requestsQuery.isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-nhs-border bg-white px-4 py-3 text-sm font-semibold text-nhs-blue hover:bg-nhs-background disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            aria-hidden="true"
            className={
              requestsQuery.isFetching
                ? 'animate-spin'
                : ''
            }
          />

          {requestsQuery.isFetching
            ? 'Refreshing...'
            : 'Refresh'}
        </button>
      </div>

      {requestsQuery.isPending ? (
        <div
          role="status"
          className="flex items-center justify-center gap-3 rounded-lg border border-nhs-border bg-white p-12 text-nhs-muted"
        >
          <LoaderCircle
            size={24}
            aria-hidden="true"
            className="animate-spin text-nhs-blue"
          />

          Loading booking requests...
        </div>
      ) : requestsQuery.isError && !requestsQuery.data ? (
        <InlineError
          title="Unable to load requests"
          message="Booking requests could not be loaded. Please try again."
          onRetry={() => {
            void requestsQuery.refetch();
          }}
        />
      ) : (
        <>
          {requestsQuery.isError && (
            <InlineError
              title="Unable to refresh requests"
              message="The information displayed may be out of date. Please try refreshing again."
              onRetry={() => {
                void requestsQuery.refetch();
              }}
            />
          )}

          <RequestSummaryCards requests={requests} />

          {requests.length === 0 ? (
            <EmptyState
              title="No booking requests"
              message="Booking requests will appear here when requesters submit them."
            />
          ) : (
            <>
              <AdminRequestFilters
                search={search}
                status={status}
                onSearchChange={setSearch}
                onStatusChange={setStatus}
              />

              <p
                aria-live="polite"
                className="text-sm text-nhs-muted"
              >
                Showing {filteredRequests.length} of{' '}
                {requests.length} requests
              </p>

              {filteredRequests.length === 0 ? (
                <EmptyState
                  title="No matching requests"
                  message="Try changing your search or status filter."
                  action={
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="font-semibold text-nhs-blue hover:underline"
                    >
                      Clear filters
                    </button>
                  }
                />
              ) : (
                <AdminRequestTable
                  requests={filteredRequests}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}