
import {
  useEffect,
  useId,
  useRef,
} from 'react';

import {
  AlertTriangle,
  LoaderCircle,
} from 'lucide-react';

import type { RequestDecision } from '../../types/admin';

interface DecisionConfirmationDialogProps {
  requestId: number;
  decision: RequestDecision | null;
  isProcessing: boolean;
  confirmationBlockedReason: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DecisionConfirmationDialog({
  requestId,
  decision,
  isProcessing,
  confirmationBlockedReason,
  onConfirm,
  onCancel,
}: DecisionConfirmationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  const titleId = useId();
  const descriptionId = useId();

  const isOpen = decision !== null;

  const isAcceptance = decision === 'Accepted';

  const action = isAcceptance ? 'accept' : 'reject';

  const isConfirmationDisabled =
    isProcessing ||
    !decision ||
    confirmationBlockedReason !== null;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
      cancelButtonRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();

        if (!isProcessing) {
          onCancel();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-nhs-border bg-white p-0 text-nhs-text shadow-xl backdrop:bg-black/50"
    >
      <div className="p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle
            size={28}
            aria-hidden="true"
            className={`mt-0.5 shrink-0 ${
              isAcceptance
                ? 'text-nhs-green'
                : 'text-nhs-red'
            }`}
          />

          <h2
            id={titleId}
            className="text-xl font-bold"
          >
            {isAcceptance ? 'Accept' : 'Reject'} request #
            {requestId}?
          </h2>
        </div>

        <div
          id={descriptionId}
          className="mt-4 space-y-4"
        >
          <p className="text-nhs-muted">
            Are you sure you want to {action} this
            clinical space booking?
          </p>

          <div className="rounded-md bg-nhs-background p-4">
            <p className="font-semibold">
              This decision cannot be reversed.
            </p>

            <p className="mt-2 text-sm text-nhs-muted">
              The system will attempt to generate a
              simulated email notification for the
              requester.
            </p>
          </div>

          {!isProcessing && confirmationBlockedReason && (
            <div
              role="alert"
              className="rounded-md border border-amber-500 bg-amber-50 p-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  size={20}
                  aria-hidden="true"
                  className="shrink-0 text-amber-700"
                />

                <div>
                  <p className="font-semibold text-amber-900">
                    Confirmation unavailable
                  </p>

                  <p className="mt-1 text-sm text-amber-900">
                    {confirmationBlockedReason}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {isProcessing && (
          <p
            role="status"
            className="mt-4 text-sm text-nhs-muted"
          >
            Processing your decision. Please wait.
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            className="rounded-md border border-nhs-border bg-white px-5 py-3 font-semibold text-nhs-text hover:bg-nhs-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isConfirmationDisabled}
            onClick={onConfirm}
            className={`inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
              isAcceptance
                ? 'bg-nhs-green enabled:hover:bg-green-800'
                : 'bg-nhs-red enabled:hover:bg-red-800'
            }`}
          >
            {isProcessing && (
              <LoaderCircle
                size={18}
                aria-hidden="true"
                className="animate-spin"
              />
            )}

            {isProcessing
              ? 'Processing...'
              : isAcceptance
                ? 'Confirm acceptance'
                : 'Confirm rejection'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
