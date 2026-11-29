import { z } from 'zod'

import {
  bookingDateToUtc,
  isValidBookingDate,
} from '../../utils/booking-date'

const locationIdSchema = z
  .string()
  .refine(
    (value) =>
      /^\d+$/.test(value) &&
      Number.isSafeInteger(Number(value)) &&
      Number(value) > 0 &&
      Number(value) <= 2147483647,
    {
      message: 'Select a valid location.',
    },
  )

const yesNoSchema = z
  .string()
  .refine(
    (value): boolean =>
      value === 'yes' || value === 'no',
    {
      message: 'Select Yes or No.',
    },
  )

const bookingDateSchema = z
  .string()
  .min(1, 'Enter a date and time.')
  .refine(
    (value) =>
      value === '' || isValidBookingDate(value),
    {
      message:
        'Enter a valid UK date and time. Avoid ambiguous clock-change times.',
    },
  )

export const createRequestSchema = z
  .object({
    costCode: z
      .string()
      .trim()
      .min(1, 'Enter a cost code.')
      .max(
        50,
        'Cost code must not exceed 50 characters.',
      ),

    budgetHolderName: z
      .string()
      .trim()
      .min(1, 'Enter the budget holder name.')
      .max(
        150,
        'Name must not exceed 150 characters.',
      ),

    budgetHolderEmail: z
      .string()
      .trim()
      .min(1, 'Enter the budget holder email.')
      .email('Enter a valid email address.')
      .max(
        256,
        'Email must not exceed 256 characters.',
      ),

    regionId: locationIdSchema,

    siteId: locationIdSchema,

    buildingId: locationIdSchema,

    startDateTime: bookingDateSchema,

    endDateTime: bookingDateSchema,

    requiresSink: yesNoSchema,

    requiresClinicalCouch: yesNoSchema,

    additionalRequirements: z
      .string()
      .trim()
      .max(
        2000,
        'Additional requirements must not exceed 2000 characters.',
      ),

    termsAccepted: z
      .boolean()
      .refine((value) => value === true, {
        message:
          'You must accept the terms and conditions.',
      }),
  })
  .superRefine((values, context) => {
    const startIsValid = isValidBookingDate(
      values.startDateTime,
    )

    const endIsValid = isValidBookingDate(
      values.endDateTime,
    )

    if (startIsValid) {
      const start = Date.parse(
        bookingDateToUtc(values.startDateTime),
      )

      if (start <= Date.now()) {
        context.addIssue({
          code: 'custom',
          path: ['startDateTime'],
          message:
            'The start date and time must be in the future.',
        })
      }
    }

    if (startIsValid && endIsValid) {
      const start = Date.parse(
        bookingDateToUtc(values.startDateTime),
      )

      const end = Date.parse(
        bookingDateToUtc(values.endDateTime),
      )

      if (end <= start) {
        context.addIssue({
          code: 'custom',
          path: ['endDateTime'],
          message:
            'The end date and time must be after the start date and time.',
        })
      }
    }
  })

export type CreateRequestFormValues = z.infer<
  typeof createRequestSchema
>

export const createRequestDefaultValues:
  CreateRequestFormValues = {
    costCode: '',
    budgetHolderName: '',
    budgetHolderEmail: '',
    regionId: '',
    siteId: '',
    buildingId: '',
    startDateTime: '',
    endDateTime: '',
    requiresSink: '',
    requiresClinicalCouch: '',
    additionalRequirements: '',
    termsAccepted: false,
  }