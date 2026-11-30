
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  bookingDateToUtc,
  getCurrentBookingDate,
  isValidBookingDate,
} from './booking-date'

afterEach(() => {
  vi.useRealTimers()
})

describe('bookingDateToUtc', () => {
  it('converts winter UK time to UTC', () => {
    expect(
      bookingDateToUtc('2027-01-15T10:00'),
    ).toBe('2027-01-15T10:00:00Z')
  })

  it('converts summer UK time to UTC', () => {
    expect(
      bookingDateToUtc('2027-07-15T10:00'),
    ).toBe('2027-07-15T09:00:00Z')
  })

  it('handles conversion across a UTC date boundary', () => {
    expect(
      bookingDateToUtc('2027-07-15T00:30'),
    ).toBe('2027-07-14T23:30:00Z')
  })

  it('preserves seconds when provided', () => {
    expect(
      bookingDateToUtc('2027-07-15T10:30:45'),
    ).toBe('2027-07-15T09:30:45Z')
  })

  it('rejects nonexistent spring daylight-saving time', () => {
    expect(() =>
      bookingDateToUtc('2027-03-28T01:30'),
    ).toThrow(RangeError)
  })

  it('rejects ambiguous autumn daylight-saving time', () => {
    expect(() =>
      bookingDateToUtc('2027-10-31T01:30'),
    ).toThrow(RangeError)
  })

  it.each([
    [
      '2027-03-28T00:30',
      '2027-03-28T00:30:00Z',
    ],
    [
      '2027-03-28T02:30',
      '2027-03-28T01:30:00Z',
    ],
    [
      '2027-10-31T00:30',
      '2027-10-30T23:30:00Z',
    ],
    [
      '2027-10-31T02:30',
      '2027-10-31T02:30:00Z',
    ],
  ])(
    'converts valid transition-day time %s',
    (input, expected) => {
      expect(
        bookingDateToUtc(input),
      ).toBe(expected)
    },
  )
})

describe('isValidBookingDate', () => {
  it.each([
    '2027-01-15T10:00',
    '2027-07-15T10:00',
    '2028-02-29T10:00',
    '2027-03-28T02:30',
    '2027-10-31T02:30',
  ])('accepts valid booking date %s', (value) => {
    expect(
      isValidBookingDate(value),
    ).toBe(true)
  })

  it.each([
    '',
    'not-a-date',
    '2027-02-30T10:00',
    '2027-13-01T10:00',
    '2027-01-15T25:00',
    '2027-01-15T10:60',
    '2027-02-29T10:00',
    '2027-03-28T01:30',
    '2027-10-31T01:30',
  ])('rejects invalid booking date %s', (value) => {
    expect(
      isValidBookingDate(value),
    ).toBe(false)
  })
})

describe('getCurrentBookingDate', () => {
  it('returns current UK local time during winter', () => {
    vi.useFakeTimers()

    vi.setSystemTime(
      new Date('2027-01-15T10:30:45Z'),
    )

    expect(
      getCurrentBookingDate(),
    ).toBe('2027-01-15T10:30')
  })

  it('returns current UK local time during summer', () => {
    vi.useFakeTimers()

    vi.setSystemTime(
      new Date('2027-07-15T10:30:45Z'),
    )

    expect(
      getCurrentBookingDate(),
    ).toBe('2027-07-15T11:30')
  })

  it('handles a UK local date boundary', () => {
    vi.useFakeTimers()

    vi.setSystemTime(
      new Date('2027-07-15T23:30:00Z'),
    )

    expect(
      getCurrentBookingDate(),
    ).toBe('2027-07-16T00:30')
  })
})
