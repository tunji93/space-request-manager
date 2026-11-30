
import {
  useRef,
  useState,
} from 'react';

import {
  CircleCheck,
  AlertTriangle,
} from 'lucide-react';

import type { RequestDecision } from '../../types/admin';

import type {
  SpaceRequestDetails,
} from '../../types/request';

import { ApiError } from '../../lib/api-error';

import { RequestDecisionControls } from './RequestDecisionControls';

import { DecisionConfirmationDialog } from './DecisionConfirmationDialog';

import { useProcessRequestDecision } from './use-process-request-decision';

interface RequestDecisionPanelProps {
  request: SpaceRequestDetails;
  disabled?: boolean;
  onRefresh: () => Promise<void>;
}

interface DecisionFeedback {
  type: 'success' | 'warning' | 'error';
  title: string;
  message: string;
}

export function RequestDecisionPanel({
  request,
  disabled = false,
  onRefresh,
}: RequestDecisionPanelProps) {
  const [selectedDecision, setSelectedDecision] =
    useState<RequestDecision | null>(null);

  const [feedback, setFeedback] =
    useState<DecisionFeedback | null>(null);

  const [requiresRefresh, setRequiresRefresh] =
    useState(false);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const submissionLock = useRef(false);

  const mutation = useProcessRequestDecision();

  const confirmationBlockedReason =
    request.status !== 'Submitted'
      ? 'This request is no longer awaiting a decision. Cancel this dialog to view its current status.'
      : disabled || requiresRefresh || isRefreshing
        ? 'The current booking information cannot be verified. Cancel this dialog and refresh the booking before making a decision.'
        : null;

  function handleDecisionSelect(
    decision: RequestDecision,
  ) {
    if (
      confirmationBlockedReason !== null ||
      mutation.isPending ||
      submissionLock.current ||
      selectedDecision !== null
    ) {
      return;
    }

    setFeedback(null);
    setSelectedDecision(decision);
  }

  function handleCancel() {
    if (submissionLock.current) {
      return;
    }

    setSelectedDecision(null);
  }

  async function handleConfirm() {
    if (
      !selectedDecision ||
      submissionLock.current ||
      mutation.isPending ||
      confirmationBlockedReason !== null
    ) {
      return;
    }

    submissionLock.current = true;

    setFeedback(null);

    try {
      const result = await mutation.mutateAsync({
        requestId: request.id,
        decision: selectedDecision,
      });

      if (result.notificationGenerated) {
        setFeedback({
          type: 'success',
          title: `Request successfully ${result.status.toLowerCase()}`,
          message:
            'The decision has been saved and a simulated email notification has been generated for the requester.',
        });
      } else {
        setFeedback({
          type: 'warning',
          title: `Request ${result.status.toLowerCase()}`,
          message:
            'The decision has been saved, but the email notification could not be generated.',
        });
      }
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 409
      ) {
        setRequiresRefresh(true);

        setFeedback({
          type: 'warning',
          title: 'Request already processed',
          message:
            'This request may have been processed by another administrator. Refresh the booking to verify its current status.',
        });
      } else if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        setRequiresRefresh(true);

        setFeedback({
          type: 'error',
          title: 'Session expired',
          message:
            'Please sign in again before attempting to process this request.',
        });
      } else if (
        error instanceof ApiError &&
        error.status === 403
      ) {
        setRequiresRefresh(true);

        setFeedback({
          type: 'error',
          title: 'Permission denied',
          message:
            'You do not have permission to process this request.',
        });
      } else {
        setRequiresRefresh(true);

        setFeedback({
          type: 'error',
          title: 'Unable to confirm decision',
          message:
            'The outcome of your submission could not be confirmed. Refresh the booking to verify its current status before trying again.',
        });
      }
    } finally {
      submissionLock.current = false;
      setSelectedDecision(null);
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true);

    try {
      await onRefresh();

      setRequiresRefresh(false);
      setFeedback(null);
    } catch {
      setFeedback({
        type: 'error',
        title: 'Unable to refresh request',
        message:
          'The current booking status could not be verified. Please try refreshing again.',
      });
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          role={
            feedback.type === 'success'
              ? 'status'
              : 'alert'
          }
          className={`rounded-lg border-l-4 p-4 ${
            feedback.type === 'success'
              ? 'border-nhs-green bg-green-50'
              : feedback.type === 'warning'
                ? 'border-amber-500 bg-amber-50'
                : 'border-nhs-red bg-red-50'
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.type === 'success' ? (
              <CircleCheck
                size={24}
                aria-hidden="true"
                className="shrink-0 text-nhs-green"
              />
            ) : (
              <AlertTriangle
                size={24}
                aria-hidden="true"
                className={`shrink-0 ${
                  feedback.type === 'warning'
                    ? 'text-amber-700'
                    : 'text-nhs-red'
                }`}
              />
            )}

            <div>
              <h2 className="font-semibold text-nhs-text">
                {feedback.title}
              </h2>

              <p className="mt-1 text-sm text-nhs-muted">
                {feedback.message}
              </p>

              {requiresRefresh && (
                <button
                  type="button"
                  disabled={isRefreshing}
                  onClick={() => {
                    void handleRefresh();
                  }}
                  className="mt-3 font-semibold text-nhs-blue underline disabled:opacity-50"
                >
                  {isRefreshing
                    ? 'Refreshing...'
                    : 'Refresh request'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {request.status === 'Submitted' && (
        <RequestDecisionControls
          disabled={
            confirmationBlockedReason !== null ||
            mutation.isPending ||
            selectedDecision !== null
          }
          onDecisionSelect={handleDecisionSelect}
        />
      )}

      <DecisionConfirmationDialog
        requestId={request.id}
        decision={selectedDecision}
        isProcessing={mutation.isPending}
        confirmationBlockedReason={confirmationBlockedReason}
        onConfirm={() => {
          void handleConfirm();
        }}
        onCancel={handleCancel}
      />
    </div>
  );
}
