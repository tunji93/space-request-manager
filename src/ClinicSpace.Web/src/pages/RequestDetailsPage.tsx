import { Link, useParams } from 'react-router-dom'

import {
  ArrowLeft,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import {
  useRequestDetails,
} from '../features/requests/use-requests'

import {
  RequestDetails,
} from '../features/requests/RequestDetails'

import {
  StatusBadge,
} from '../components/ui/StatusBadge'

import {
  InlineError,
} from '../components/feedback/InlineError'

import { ApiError } from '../lib/api-error'

export function RequestDetailsPage() {
  const { id } = useParams<{ id: string }>()

  const requestId = Number(id)

  const isValidId =
    !!id &&
    /^\d+$/.test(id) &&
    Number.isSafeInteger(requestId) &&
    requestId > 0 &&
    requestId <= 2147483647

  const {
    data: request,
    error,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useRequestDetails(
    isValidId ? requestId : 0,
  )

  const backLink = (
    <Link
      to="/requests"
      className="inline-flex items-center gap-2
        font-semibold text-nhs-blue underline
        hover:text-nhs-dark-blue"
    >
      <ArrowLeft
        className="h-4 w-4"
        aria-hidden="true"
      />

      Back to My Requests
    </Link>
  )

  // Invalid request reference
  if (!isValidId) {
    return (
      <section className="space-y-6">
        {backLink}

        <h1 className="text-3xl font-bold">
          Invalid request reference
        </h1>

        <InlineError
          title="Invalid request"
          message="The request reference is not valid.
            Return to My Requests to select a booking."
        />
      </section>
    )
  }

  // Loading state
  if (isPending) {
    return (
      <section className="space-y-6">
        {backLink}

        <h1 className="text-3xl font-bold">
          Request #{requestId}
        </h1>

        <div
          role="status"
          className="flex items-center justify-center
            gap-3 rounded-lg border border-nhs-border
            bg-white p-12"
        >
          <LoaderCircle
            className="h-6 w-6 animate-spin
              text-nhs-blue"
            aria-hidden="true"
          />

          <p>Loading request details...</p>
        </div>
      </section>
    )
  }

  // Error state
  if (isError) {
    const isNotFound =
      error instanceof ApiError &&
      error.status === 404

    return (
      <section className="space-y-6">
        {backLink}

        <h1 className="text-3xl font-bold">
          Request #{requestId}
        </h1>

        {isNotFound ? (
          <InlineError
            title="Request not found"
            message="The requested booking could
              not be found or is not available to you."
          />
        ) : (
          <InlineError
            title="Unable to load request"
            message="We could not retrieve the booking
              details. Please try again."
            onRetry={() => void refetch()}
          />
        )}
      </section>
    )
  }

  // Successful response
  return (
    <section className="space-y-6">
      {backLink}

      <div
        className="flex flex-col justify-between
          gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <div
            className="flex flex-wrap
              items-center gap-3"
          >
            <h1 className="text-3xl font-bold">
              Request #{request.id}
            </h1>

            <StatusBadge status={request.status} />
          </div>

          <p className="mt-2 text-nhs-muted">
            Clinical space booking details
          </p>
        </div>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => void refetch()}
          className="inline-flex items-center
            justify-center gap-2 rounded border
            border-nhs-border bg-white px-4 py-2
            font-semibold text-nhs-blue
            hover:bg-blue-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              isFetching ? 'animate-spin' : ''
            }`}
            aria-hidden="true"
          />

          Refresh
        </button>
      </div>

      <RequestDetails request={request} />
    </section>
  )
}