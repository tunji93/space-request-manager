import { Temporal } from '@js-temporal/polyfill'

const BOOKING_TIMEZONE = 'Europe/London'

export function bookingDateToUtc(
  value: string,
): string {
  return Temporal.PlainDateTime
    .from(value)
    .toZonedDateTime(BOOKING_TIMEZONE, {
      disambiguation: 'reject',
    })
    .toInstant()
    .toString()
}

export function isValidBookingDate(
  value: string,
): boolean {
  try {
    bookingDateToUtc(value)

    return true
  } catch {
    return false
  }
}

export function getCurrentBookingDate(): string {
  return Temporal.Now
    .plainDateTimeISO(BOOKING_TIMEZONE)
    .toString({
      smallestUnit: 'minute',
    })
}