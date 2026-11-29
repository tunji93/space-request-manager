import {
  useFormContext,
  useWatch,
} from 'react-hook-form'

import { YesNoField } from '../../components/ui/YesNoField'
import { FormField } from '../../components/ui/FormField'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

export function ClinicalRequirementFields() {
  const {
    register,
    control,
    formState: { errors, isSubmitting },
  } = useFormContext<CreateRequestFormValues>()

  const additionalRequirements = useWatch({
    control,
    name: 'additionalRequirements',
  })

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <YesNoField
          id="requiresSink"
          label="Is a sink required?"
          registration={register('requiresSink')}
          error={errors.requiresSink?.message}
          disabled={isSubmitting}
        />

        <YesNoField
          id="requiresClinicalCouch"
          label="Is a clinical couch required?"
          registration={register(
            'requiresClinicalCouch',
          )}
          error={
            errors.requiresClinicalCouch?.message
          }
          disabled={isSubmitting}
        />
      </div>

      <FormField
        id="additionalRequirements"
        label="Additional requirements (optional)"
        hint="Describe any additional requirements.
          Do not include patient-identifiable information."
        error={
          errors.additionalRequirements?.message
        }
      >
        <textarea
          {...register('additionalRequirements')}
          id="additionalRequirements"
          rows={5}
          maxLength={2000}
          disabled={isSubmitting}
          aria-invalid={
            !!errors.additionalRequirements
          }
          aria-describedby={
            errors.additionalRequirements
              ? 'additionalRequirements-hint additionalRequirements-error'
              : 'additionalRequirements-hint'
          }
          className={`
            block w-full resize-y rounded
            border bg-white px-3 py-2.5
            disabled:bg-gray-100
            ${
              errors.additionalRequirements
                ? 'border-2 border-nhs-red'
                : 'border-nhs-muted'
            }
          `}
        />

        <p className="text-right text-sm text-nhs-muted">
          {additionalRequirements?.length ?? 0}
          /2000 characters
        </p>
      </FormField>
    </div>
  )
}