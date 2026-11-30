
import {
  describe,
  expect,
  it,
} from 'vitest'

import {
  formatDate,
  formatDateTime,
  formatTime,
} from './date'

describe('formatDate', () => {
  it('formats dates using UK conventions', () => {
    expect(
      formatDate('2027-01-15T10:00:00Z'),
    ).toBe('15 Jan 2027')
  })

  it('handles single-digit days', () => {
    expect(
      formatDate('2027-01-05T10:00:00Z'),
    ).toBe('5 Jan 2027')
  })

  it('uses the UK local date across midnight', () => {
    expect(
      formatDate('2027-07-15T23:30:00Z'),
    ).toBe('16 Jul 2027')
  })
})

describe('formatTime', () => {
  it('formats winter timestamps in GMT', () => {
    expect(
      formatTime('2027-01-15T10:30:00Z'),
    ).toBe('10:30')
  })

  it('formats summer timestamps in BST', () => {
    expect(
      formatTime('2027-07-15T10:30:00Z'),
    ).toBe('11:30')
  })

  it('formats midnight using the 24-hour clock', () => {
    expect(
      formatTime('2027-01-15T00:00:00Z'),
    ).toBe('00:00')
  })

  it('preserves leading zeros', () => {
    expect(
      formatTime('2027-01-15T09:05:00Z'),
    ).toBe('09:05')
  })

  it('handles timestamps with explicit offsets', () => {
    expect(
      formatTime('2027-07-15T12:30:00+02:00'),
    ).toBe('11:30')
  })
})

describe('formatDateTime', () => {
  it('formats winter date and time together', () => {
    expect(
      formatDateTime('2027-01-15T10:30:00Z'),
    ).toBe('15 Jan 2027, 10:30')
  })

  it('formats summer date and time together', () => {
    expect(
      formatDateTime('2027-07-15T10:30:00Z'),
    ).toBe('15 Jul 2027, 11:30')
  })

  it('handles a UK local date boundary', () => {
    expect(
      formatDateTime('2027-07-15T23:30:00Z'),
    ).toBe('16 Jul 2027, 00:30')
  })
})
