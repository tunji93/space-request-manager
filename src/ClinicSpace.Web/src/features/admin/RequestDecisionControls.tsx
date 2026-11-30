import {
  CircleCheck,
  CircleX,
  Info,
} from 'lucide-react';

import type { RequestDecision } from '../../types/admin';

interface RequestDecisionControlsProps {
  disabled?: boolean;
  onDecisionSelect: (decision: RequestDecision) => void;
}

export function RequestDecisionControls({
  disabled = false,
  onDecisionSelect,
}: RequestDecisionControlsProps) {
  return (
    <section
      aria-labelledby="process-request-heading"
      className="rounded-lg border border-nhs-border bg-white p-6"
    >
      <h2
        id="process-request-heading"
        className="text-xl font-semibold text-nhs-text"
      >
        Process request
      </h2>

      <p className="mt-2 text-nhs-muted">
        Review the booking information before making a decision.
      </p>

      <div className="mt-5 flex items-start gap-3 rounded-md bg-nhs-background p-4">
        <Info
          size={22}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-nhs-blue"
        />

        <div>
          <p className="font-semibold text-nhs-text">
            Important
          </p>

          <p className="mt-1 text-sm text-nhs-muted">
            Once a decision has been confirmed, it cannot be
            reversed. A notification will be generated for
            the requester.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onDecisionSelect('Accepted')}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-nhs-green px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CircleCheck
            size={20}
            aria-hidden="true"
          />

          Accept request
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onDecisionSelect('Rejected')}
          className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-nhs-red bg-white px-6 py-3 font-semibold text-nhs-red hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CircleX
            size={20}
            aria-hidden="true"
          />

          Reject request
        </button>
      </div>
    </section>
  );
}