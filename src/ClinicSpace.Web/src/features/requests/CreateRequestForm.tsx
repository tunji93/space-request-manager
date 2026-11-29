import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  FormProvider,
  useForm,
} from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import {
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'

import { useAuth } from '../auth/use-auth'

import { FormSection } from '../../components/ui/FormSection'
import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'

import { BudgetFields } from './BudgetFields'
import { LocationFields } from './LocationFields'
import { BookingPeriodFields } from './BookingPeriodFields'

import {
  ClinicalRequirementFields,
} from './ClinicalRequirementFields'

import {
  TermsAcceptanceField,
} from './TermsAcceptanceField'

import {
  createRequestSchema,
  createRequestDefaultValues,
} from './create-request-schema'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

import {
  toCreateSpaceRequest,
} from './create-request-mapper'

import {
  applyCreateRequestErrors,
} from './create-request-errors'

import { useCreateRequest } from './use-create-request'

export function CreateRequestForm() {
  const { user } = useAuth()

  const navigate = useNavigate()

  const createRequestMutation = useCreateRequest()

  const [serverError, setServerError] =
    useState<string | null>(null)

  const submissionLock = useRef(false)

  const methods = useForm<CreateRequestFormValues>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: createRequestDefaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  })

  const {
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = methods

  async function onSubmit(
    values: CreateRequestFormValues,
  ) {
    if (submissionLock.current) {
      return
    }

    submissionLock.current = true

    setServerError(null)

    try {
      const payload = toCreateSpaceRequest(values)

      const request =
        await createRequestMutation.mutateAsync(
          payload,
        )

      navigate(`/requests/${request.id}`, {
        replace: true,
        state: {
          requestCreated: true,
        },
      })
    } catch (error) {
      const message = applyCreateRequestErrors(
        error,
        setError,
      )

      setServerError(message)
    } finally {
      submissionLock.current = false
    }
  }

  if (!user) {
    return null
  }

  return (
    <FormProvider {...methods}>
      <form
        noValidate
        onSubmit={(event) => {
          void handleSubmit(
            onSubmit,
            () => setServerError(null),
          )(event)
        }}
        className="space-y-6"
      >
        <p className="text-sm text-nhs-muted">
          Fields marked with an asterisk (*) are
          required.
        </p>

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-3
              rounded border-2 border-nhs-red
              bg-red-50 p-4"
          >
            <AlertCircle
              className="h-5 w-5 shrink-0
                text-nhs-red"
              aria-hidden="true"
            />

            <div>
              <p className="font-bold text-nhs-red">
                Unable to submit request
              </p>

              <p className="mt-1 text-sm">
                {serverError}
              </p>
            </div>
          </div>
        )}

        <FormSection
          title="Requester information"
          description="These details are taken
            from your authenticated account."
        >
          <div className="grid gap-6 md:grid-cols-2">
            <FormField
              id="requesterName"
              label="Full name"
            >
              <TextInput
                id="requesterName"
                value={user.fullName}
                readOnly
              />
            </FormField>

            <FormField
              id="requesterEmail"
              label="Email address"
            >
              <TextInput
                id="requesterEmail"
                type="email"
                value={user.email}
                readOnly
              />
            </FormField>
          </div>
        </FormSection>

        <FormSection title="Budget information">
          <BudgetFields />
        </FormSection>

        <FormSection
          title="Location and booking period"
          description="Select the clinical location
            and required booking period."
        >
          <LocationFields />

          <BookingPeriodFields />
        </FormSection>

        <FormSection title="Clinical requirements">
          <ClinicalRequirementFields />
        </FormSection>

        <FormSection title="Terms and conditions">
          <TermsAcceptanceField />
        </FormSection>

        <div
          className="flex flex-wrap items-center
            justify-between gap-4"
        >
          {isSubmitting ? (
            <span className="text-nhs-muted">
              Cancel
            </span>
          ) : (
            <Link
              to="/requests"
              className="rounded border
                border-nhs-muted bg-white
                px-6 py-3 font-semibold
                text-nhs-text hover:bg-gray-50"
            >
              Cancel
            </Link>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center
              justify-center gap-2 rounded
              bg-nhs-blue px-6 py-3 font-bold
              text-white hover:bg-nhs-dark-blue
              disabled:cursor-not-allowed
              disabled:opacity-60"
          >
            {isSubmitting && (
              <LoaderCircle
                className="h-5 w-5 animate-spin"
                aria-hidden="true"
              />
            )}

            {isSubmitting
              ? 'Submitting request...'
              : 'Submit request'}
          </button>
        </div>
      </form>
    </FormProvider>
  )
}