import {
  Link,
  useParams,
} from 'react-router-dom';

import {
  ArrowLeft,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';

import { StatusBadge } from '../components/ui/StatusBadge';

import { EmptyState } from '../components/feedback/EmptyState';

import { InlineError } from '../components/feedback/InlineError';

import { RequestDetails } from '../features/requests/RequestDetails';

import { RequestDecisionPanel } from '../features/admin/RequestDecisionPanel';

import { useAdminRequestDetails } from '../features/admin/use-admin-requests';

import { ApiError } from '../lib/api-error';

export function ReviewRequestPage() {
  const { id } = useParams<{ id: string }>();

  const requestId = Number(id);

  const isValidRequestId =
    typeof id === 'string' &&
    /^\d+$/.test(id) &&
    Number.isSafeInteger(requestId) &&
    requestId > 0 &&
    requestId <= 2147483647;

  const requestQuery = useAdminRequestDetails(
    isValidRequestId ? requestId : 0,
  );

  const request = requestQuery.data;

  const isNotFound =
    requestQuery.error instanceof ApiError &&
    requestQuery.error.status === 404;

  const isAccessError =
    requestQuery.error instanceof ApiError &&
    (
      requestQuery.error.status === 401 ||
      requestQuery.error.status === 403
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/admin/requests"
        className="inline-flex items-center gap-2 font-semibold text-nhs-blue hover:underline"
      >
        <ArrowLeft
          size={18}
          aria-hidden="true"
        />

        Back to Manage Requests
      </Link>

      {!isValidRequestId || isNotFound ? (
        <EmptyState
          title="Request not found"
          message="The specified booking request could not be found."
          action={
            <Link
              to="/admin/requests"
              className="font-semibold text-nhs-blue hover:underline"
            >
              Return to Manage Requests
            </Link>
          }
        />
      ) : isAccessError ? (
        <InlineError
          title="Unable to access request"
          message="Your session or permissions may have changed. Please sign in again."
        />
      ) : requestQuery.isPending ? (
        <div
          role="status"
          className="flex items-center justify-center gap-3 rounded-lg border border-nhs-border bg-white p-12 text-nhs-muted"
        >
          <LoaderCircle
            size={24}
            aria-hidden="true"
            className="animate-spin text-nhs-blue"
          />

          Loading request details...
        </div>
      ) : requestQuery.isError && !request ? (
        <InlineError
          title="Unable to load request"
          message="The booking details could not be loaded. Please try again."
          onRetry={() => {
            void requestQuery.refetch();
          }}
        />
      ) : request ? (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold text-nhs-text">
                  {request.status === 'Submitted'
                    ? 'Review Request'
                    : 'Request Details'}{' '}
                  #{request.id}
                </h1>

                <StatusBadge status={request.status} />
              </div>

              <p className="mt-2 text-nhs-muted">
                Review the clinical space booking information.
              </p>
            </div>

            <button
              type="button"
              disabled={requestQuery.isFetching}
              onClick={() => {
                void requestQuery.refetch();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-nhs-border bg-white px-4 py-3 text-sm font-semibold text-nhs-blue hover:bg-nhs-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                aria-hidden="true"
                className={
                  requestQuery.isFetching
                    ? 'animate-spin'
                    : ''
                }
              />

              {requestQuery.isFetching
                ? 'Refreshing...'
                : 'Refresh'}
            </button>
          </div>

          {requestQuery.isError && (
            <InlineError
              title="Unable to refresh request"
              message="The displayed booking information may be out of date."
              onRetry={() => {
                void requestQuery.refetch();
              }}
            />
          )}

          <RequestDecisionPanel
            key={request.id}
            request={request}
            disabled={
              requestQuery.isFetching ||
              requestQuery.isError
            }
            onRefresh={async () => {
              await requestQuery.refetch({
                throwOnError: true,
              });
            }}
          />

          <RequestDetails request={request} />
        </>
      ) : null}
    </div>
  );
}