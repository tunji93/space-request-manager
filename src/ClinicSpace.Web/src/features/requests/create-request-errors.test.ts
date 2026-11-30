
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import type {
  UseFormSetError,
} from 'react-hook-form'

import { ApiError } from '../../lib/api-error'

import {
  applyCreateRequestErrors,
} from './create-request-errors'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

describe('applyCreateRequestErrors', () => {
  const setError =
    vi.fn<UseFormSetError<CreateRequestFormValues>>()

  beforeEach(() => {
    setError.mockClear()
  })

  describe('authentication and authorisation', () => {
    it('handles expired authentication sessions', () => {
      const message = applyCreateRequestErrors(
        new ApiError(401, 'Unauthorized'),
        setError,
      )

      expect(message).toBe(
        'Your session has expired. Please sign in again.',
      )

      expect(setError).not.toHaveBeenCalled()
    })

    it('handles insufficient permissions', () => {
      const message = applyCreateRequestErrors(
        new ApiError(403, 'Forbidden'),
        setError,
      )

      expect(message).toBe(
        'You do not have permission to create a request.',
      )

      expect(setError).not.toHaveBeenCalled()
    })
  })

  describe('field validation errors', () => {
    it('maps camelCase validation errors', () => {
      const message = applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            costCode: ['Invalid cost code.'],
          },
        ),
        setError,
      )

      expect(setError).toHaveBeenCalledWith(
        'costCode',
        {
          type: 'server',
          message: 'Invalid cost code.',
        },
      )

      expect(message).toBe(
        'Please correct the highlighted fields and try again.',
      )
    })

    it('maps PascalCase validation errors', () => {
      applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            BudgetHolderEmail: [
              'Invalid email address.',
            ],
          },
        ),
        setError,
      )

      expect(setError).toHaveBeenCalledWith(
        'budgetHolderEmail',
        {
          type: 'server',
          message: 'Invalid email address.',
        },
      )
    })

    it('matches field names case-insensitively', () => {
      applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            BUILDINGID: ['Invalid building.'],
          },
        ),
        setError,
      )

      expect(setError).toHaveBeenCalledWith(
        'buildingId',
        {
          type: 'server',
          message: 'Invalid building.',
        },
      )
    })

    it('maps errors for multiple fields', () => {
      applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            CostCode: ['Invalid cost code.'],
            StartDateTime: ['Invalid start date.'],
            TermsAccepted: [
              'Terms must be accepted.',
            ],
          },
        ),
        setError,
      )

      expect(setError).toHaveBeenCalledTimes(3)

      expect(setError).toHaveBeenCalledWith(
        'costCode',
        {
          type: 'server',
          message: 'Invalid cost code.',
        },
      )

      expect(setError).toHaveBeenCalledWith(
        'startDateTime',
        {
          type: 'server',
          message: 'Invalid start date.',
        },
      )

      expect(setError).toHaveBeenCalledWith(
        'termsAccepted',
        {
          type: 'server',
          message: 'Terms must be accepted.',
        },
      )
    })

    it('combines multiple messages for one field', () => {
      applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            CostCode: [
              'Cost code is invalid.',
              'Check the supplied value.',
            ],
          },
        ),
        setError,
      )

      expect(setError).toHaveBeenCalledWith(
        'costCode',
        {
          type: 'server',
          message:
            'Cost code is invalid. Check the supplied value.',
        },
      )
    })
  })

  describe('general validation errors', () => {
    it('returns errors for unrecognised fields', () => {
      const message = applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            General: ['Booking is unavailable.'],
          },
        ),
        setError,
      )

      expect(message).toBe(
        'Booking is unavailable.',
      )

      expect(setError).not.toHaveBeenCalled()
    })

    it('combines multiple general errors', () => {
      const message = applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            General: ['First error.'],
            Request: ['Second error.'],
          },
        ),
        setError,
      )

      expect(message).toBe(
        'First error. Second error.',
      )
    })

    it('handles mixed field and general errors', () => {
      const message = applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            CostCode: ['Invalid cost code.'],
            General: ['Booking is unavailable.'],
          },
        ),
        setError,
      )

      expect(setError).toHaveBeenCalledWith(
        'costCode',
        {
          type: 'server',
          message: 'Invalid cost code.',
        },
      )

      expect(message).toBe(
        'Booking is unavailable.',
      )
    })

    it('handles an empty validation error dictionary', () => {
      const message = applyCreateRequestErrors(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {},
        ),
        setError,
      )

      expect(message).toBe('Validation failed')

      expect(setError).not.toHaveBeenCalled()
    })

    it('handles bad requests without field errors', () => {
      const message = applyCreateRequestErrors(
        new ApiError(400, 'Invalid request'),
        setError,
      )

      expect(message).toBe('Invalid request')

      expect(setError).not.toHaveBeenCalled()
    })
  })

  describe('service and network failures', () => {
    it.each([500, 502, 503, 504])(
      'handles HTTP %s without exposing internal errors',
      (status) => {
        const message = applyCreateRequestErrors(
          new ApiError(
            status,
            'Internal database information',
          ),
          setError,
        )

        expect(message).toBe(
          'The service encountered an error. Check My Requests before trying again.',
        )

        expect(setError).not.toHaveBeenCalled()
      },
    )

    it('handles network failures', () => {
      const message = applyCreateRequestErrors(
        new TypeError('Failed to fetch'),
        setError,
      )

      expect(message).toBe(
        'Unable to confirm submission. Check your connection and My Requests before trying again.',
      )

      expect(setError).not.toHaveBeenCalled()
    })

    it('handles unexpected errors', () => {
      const message = applyCreateRequestErrors(
        new Error('Unexpected error'),
        setError,
      )

      expect(message).toBe(
        'Unable to confirm submission. Check your connection and My Requests before trying again.',
      )
    })

    it('handles non-Error exceptions', () => {
      const message = applyCreateRequestErrors(
        'Unexpected failure',
        setError,
      )

      expect(message).toBe(
        'Unable to confirm submission. Check your connection and My Requests before trying again.',
      )
    })

    it('preserves other API error messages', () => {
      const message = applyCreateRequestErrors(
        new ApiError(
          409,
          'Request conflict.',
        ),
        setError,
      )

      expect(message).toBe('Request conflict.')
    })
  })
})
