import {
  useFormContext,
  useWatch,
} from 'react-hook-form'

import { FormField } from '../../components/ui/FormField'
import { TextInput } from '../../components/ui/TextInput'

import {
  getCurrentBookingDate,
} from '../../utils/booking-date'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

export function BookingPeriodFields() {
  const {
    register,
    control,
    formState: { errors, isSubmitting },
  } = useFormContext<CreateRequestFormValues>()

  const startDateTime = useWatch({
    control,
    name: 'startDateTime',
  })

  return (
    <div className="space-y-4">
      <p
        id="booking-timezone"
        className="text-sm text-nhs-muted"
      >
        All booking times are in UK local time
        (GMT or BST, depending on the date).
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          id="startDateTime"
          label="Start date and time"
          required
          error={errors.startDateTime?.message}
        >
          <TextInput
            {...register('startDateTime')}
            id="startDateTime"
            type="datetime-local"
            min={getCurrentBookingDate()}
            required
            disabled={isSubmitting}
            invalid={!!errors.startDateTime}
            aria-describedby={
              errors.startDateTime
                ? 'booking-timezone startDateTime-error'
                : 'booking-timezone'
            }
          />
        </FormField>

        <FormField
          id="endDateTime"
          label="End date and time"
          required
          error={errors.endDateTime?.message}
        >
          <TextInput
            {...register('endDateTime')}
            id="endDateTime"
            type="datetime-local"
            min={
              startDateTime ||
              getCurrentBookingDate()
            }
            required
            disabled={isSubmitting}
            invalid={!!errors.endDateTime}
            aria-describedby={
              errors.endDateTime
                ? 'booking-timezone endDateTime-error'
                : 'booking-timezone'
            }
          />
        </FormField>
      </div>
    </div>
  )
}