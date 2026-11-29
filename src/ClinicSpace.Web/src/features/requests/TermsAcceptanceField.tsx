import { useFormContext } from 'react-hook-form'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

export function TermsAcceptanceField() {
  const {
    register,
    formState: { errors, isSubmitting },
  } = useFormContext<CreateRequestFormValues>()

  return (
    <div className="space-y-4">
      <div
        id="terms-description"
        className="rounded border border-nhs-border
          bg-nhs-background p-4 text-sm"
      >
        <p className="font-semibold">
          Booking terms and conditions
        </p>

        <p className="mt-2">
          By submitting this request, you confirm
          that the information provided is accurate
          and that the booking is subject to
          administrator approval.
        </p>

        <p className="mt-2 text-nhs-muted">
          These are placeholder terms for the
          demonstration application.
        </p>
      </div>

      <label
        htmlFor="termsAccepted"
        className="flex cursor-pointer
          items-start gap-3"
      >
        <input
          {...register('termsAccepted')}
          id="termsAccepted"
          type="checkbox"
          required
          disabled={isSubmitting}
          aria-invalid={!!errors.termsAccepted}
          aria-describedby={
            errors.termsAccepted
              ? 'terms-description termsAccepted-error'
              : 'terms-description'
          }
          className="mt-0.5 h-5 w-5 shrink-0
            accent-nhs-blue"
        />

        <span className="font-semibold">
          I accept the terms and conditions.
          <span
            className="ml-1 text-nhs-red"
            aria-hidden="true"
          >
            *
          </span>
        </span>
      </label>

      {errors.termsAccepted && (
        <p
          id="termsAccepted-error"
          role="alert"
          className="text-sm font-semibold
            text-nhs-red"
        >
          {errors.termsAccepted.message}
        </p>
      )}
    </div>
  )
}