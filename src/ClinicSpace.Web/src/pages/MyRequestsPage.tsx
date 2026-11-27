import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Plus,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import {
  useMyRequests,
} from '../features/requests/use-requests'

import {
  filterRequests,
} from '../features/requests/request-filters'

import {
  RequestTable,
} from '../features/requests/RequestTable'

import {
  RequestSummaryCards,
} from '../components/ui/RequestSummaryCards'

import {
  RequestFilters,
  type StatusFilter,
} from '../components/ui/RequestFilters'

import {
  EmptyState,
} from '../components/feedback/EmptyState'

import {
  InlineError,
} from '../components/feedback/InlineError'

export function MyRequestsPage() {
  const [search, setSearch] = useState('')

  const [status, setStatus] =
    useState<StatusFilter>('All')

  const {
    data: requests = [],
    isPending,
    isError,
    isFetching,
    refetch,
  } = useMyRequests()

  const filteredRequests = filterRequests(
    requests,
    search,
    status,
  )

  const createRequestLink = (
    <Link
      to="/requests/new"
      className="inline-flex items-center
        justify-center gap-2 rounded
        bg-nhs-blue px-5 py-3 font-semibold
        text-white hover:bg-nhs-dark-blue"
    >
      <Plus
        className="h-5 w-5"
        aria-hidden="true"
      />

      Create Request
    </Link>
  )

  return (
    <section className="space-y-6">
      <div
        className="flex flex-col justify-between
          gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-3xl font-bold">
            My Requests
          </h1>

          <p className="mt-2 text-nhs-muted">
            View and track your clinical space
            booking requests.
          </p>
        </div>

        {createRequestLink}
      </div>

      {isPending ? (
        <div
          role="status"
          className="flex items-center
            justify-center gap-3 rounded-lg
            border border-nhs-border
            bg-white p-12"
        >
          <LoaderCircle
            className="h-6 w-6 animate-spin
              text-nhs-blue"
            aria-hidden="true"
          />

          <p>Loading your requests...</p>
        </div>
      ) : isError ? (
        <InlineError
          title="Unable to load requests"
          message="We could not retrieve your
            requests. Please try again."
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <RequestSummaryCards
            requests={requests}
          />

          <section
            aria-labelledby="requests-heading"
            className="rounded-lg border
              border-nhs-border bg-white"
          >
            <div className="space-y-5 p-5">
              <div
                className="flex items-center
                  justify-between gap-3"
              >
                <h2
                  id="requests-heading"
                  className="text-xl font-bold"
                >
                  Your requests
                </h2>

                <button
                  type="button"
                  disabled={isFetching}
                  onClick={() => void refetch()}
                  className="inline-flex items-center
                    gap-2 rounded border
                    border-nhs-border px-3 py-2
                    text-sm font-semibold
                    text-nhs-blue hover:bg-blue-50
                    disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${
                      isFetching
                        ? 'animate-spin'
                        : ''
                    }`}
                    aria-hidden="true"
                  />

                  Refresh
                </button>
              </div>

              {requests.length > 0 && (
                <RequestFilters
                  search={search}
                  status={status}
                  onSearchChange={setSearch}
                  onStatusChange={setStatus}
                />
              )}
            </div>

            {requests.length === 0 ? (
              <EmptyState
                title="No requests yet"
                message="You have not submitted any
                  clinical space requests. Create
                  your first request to get started."
                action={createRequestLink}
              />
            ) : filteredRequests.length === 0 ? (
              <EmptyState
                title="No matching requests"
                message="Try changing your search
                  or status filter."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('')
                      setStatus('All')
                    }}
                    className="font-semibold
                      text-nhs-blue underline"
                  >
                    Clear filters
                  </button>
                }
              />
            ) : (
              <RequestTable
                requests={filteredRequests}
              />
            )}

            <div
              aria-live="polite"
              className="border-t border-nhs-border
                px-5 py-4 text-sm text-nhs-muted"
            >
              Showing {filteredRequests.length} of{' '}
              {requests.length} requests
            </div>
          </section>
        </>
      )}
    </section>
  )
}