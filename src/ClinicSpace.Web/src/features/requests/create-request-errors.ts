import type {
  UseFormSetError,
} from 'react-hook-form'

import { ApiError } from '../../lib/api-error'

import {
  createRequestDefaultValues,
} from './create-request-schema'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

type FormFieldName = keyof CreateRequestFormValues

const formFields = Object.keys(
  createRequestDefaultValues,
) as FormFieldName[]

export function applyCreateRequestErrors(
  error: unknown,
  setError: UseFormSetError<CreateRequestFormValues>,
): string {
  if (error instanceof ApiError) {
    if (error.isUnauthorized) {
      return 'Your session has expired. Please sign in again.'
    }

    if (error.isForbidden) {
      return 'You do not have permission to create a request.'
    }

    if (error.isValidationError && error.errors) {
      const generalErrors: string[] = []

      let mappedErrors = 0

      for (const [key, messages] of Object.entries(
        error.errors,
      )) {
        const field = formFields.find(
          (fieldName) =>
            fieldName.toLowerCase() ===
            key.toLowerCase(),
        )

        const message = messages.join(' ')

        if (field) {
          setError(field, {
            type: 'server',
            message,
          })

          mappedErrors++
        } else {
          generalErrors.push(message)
        }
      }

      if (generalErrors.length > 0) {
        return generalErrors.join(' ')
      }

      if (mappedErrors > 0) {
        return 'Please correct the highlighted fields and try again.'
      }
    }

    if (error.status >= 500) {
      return 'The service encountered an error. Check My Requests before trying again.'
    }

    return error.message
  }

  return 'Unable to confirm submission. Check your connection and My Requests before trying again.'
}