
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  createRequestDefaultValues,
  createRequestSchema,
} from './create-request-schema'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

import {
  createValidRequestForm,
} from '../../test/request-fixtures'

beforeEach(() => {
  vi.useFakeTimers()

  vi.setSystemTime(
    new Date('2027-01-01T10:00:00Z'),
  )
})

afterEach(() => {
  vi.useRealTimers()
})

function expectInvalidField(
  overrides: Partial<CreateRequestFormValues>,
  field: keyof CreateRequestFormValues,
) {
  const result = createRequestSchema.safeParse(
    createValidRequestForm(overrides),
  )

  expect(result.success).toBe(false)

  if (result.success) {
    throw new Error('Expected validation to fail.')
  }

  expect(
    result.error.issues.some(
      (issue) => issue.path[0] === field,
    ),
  ).toBe(true)
}

describe('createRequestSchema', () => {
  describe('valid submissions', () => {
    it('accepts a complete valid booking', () => {
      const values = createValidRequestForm()

      const result =
        createRequestSchema.safeParse(values)

      expect(result.success).toBe(true)
    })

    it('rejects the initial empty form', () => {
      const result = createRequestSchema.safeParse(
        createRequestDefaultValues,
      )

      expect(result.success).toBe(false)
    })

    it('accepts empty additional requirements', () => {
      const result = createRequestSchema.safeParse(
        createValidRequestForm({
          additionalRequirements: '',
        }),
      )

      expect(result.success).toBe(true)
    })

    it('trims surrounding whitespace', () => {
      const result = createRequestSchema.parse(
        createValidRequestForm({
          costCode: '  CC-001  ',
          budgetHolderName: '  Test Holder  ',
          budgetHolderEmail: '  holder@example.test  ',
          additionalRequirements: '  Accessible room  ',
        }),
      )

      expect(result.costCode).toBe('CC-001')

      expect(result.budgetHolderName).toBe(
        'Test Holder',
      )

      expect(result.budgetHolderEmail).toBe(
        'holder@example.test',
      )

      expect(result.additionalRequirements).toBe(
        'Accessible room',
      )
    })
  })

  describe('budget information', () => {
    it.each([
      '',
      '   ',
    ])('rejects empty cost code "%s"', (value) => {
      expectInvalidField(
        { costCode: value },
        'costCode',
      )
    })

    it.each([
      '',
      '   ',
    ])('rejects empty budget holder name "%s"', (value) => {
      expectInvalidField(
        { budgetHolderName: value },
        'budgetHolderName',
      )
    })

    it.each([
      '',
      '   ',
      'invalid-email',
      'holder@',
      '@example.test',
      'holder example@example.test',
    ])('rejects invalid email "%s"', (value) => {
      expectInvalidField(
        { budgetHolderEmail: value },
        'budgetHolderEmail',
      )
    })

    it('rejects cost codes exceeding 50 characters', () => {
      expectInvalidField(
        { costCode: 'A'.repeat(51) },
        'costCode',
      )
    })

    it('accepts a 50-character cost code', () => {
      expect(
        createRequestSchema.safeParse(
          createValidRequestForm({
            costCode: 'A'.repeat(50),
          }),
        ).success,
      ).toBe(true)
    })

    it('rejects names exceeding 150 characters', () => {
      expectInvalidField(
        { budgetHolderName: 'A'.repeat(151) },
        'budgetHolderName',
      )
    })

    it('accepts a 150-character budget holder name', () => {
      expect(
        createRequestSchema.safeParse(
          createValidRequestForm({
            budgetHolderName: 'A'.repeat(150),
          }),
        ).success,
      ).toBe(true)
    })

    it('rejects email exceeding 256 characters', () => {
      expectInvalidField(
        {
          budgetHolderEmail:
            'a'.repeat(250) + '@example.test',
        },
        'budgetHolderEmail',
      )
    })
  })

  describe('location selection', () => {
    const locationFields = [
      'regionId',
      'siteId',
      'buildingId',
    ] as const

    describe.each(locationFields)('%s', (field) => {
      it.each([
        '',
        '0',
        '-1',
        '1.5',
        'abc',
        '1e3',
        '2147483648',
        '9007199254740992',
        ' 1 ',
      ])('rejects invalid location ID "%s"', (value) => {
        expectInvalidField(
          { [field]: value },
          field,
        )
      })

      it('accepts the maximum supported integer ID', () => {
        const result = createRequestSchema.safeParse(
          createValidRequestForm({
            [field]: '2147483647',
          }),
        )

        expect(result.success).toBe(true)
      })
    })
  })

  describe('booking period', () => {
    it('rejects missing start date', () => {
      expectInvalidField(
        { startDateTime: '' },
        'startDateTime',
      )
    })

    it('rejects missing end date', () => {
      expectInvalidField(
        { endDateTime: '' },
        'endDateTime',
      )
    })

    it('rejects a start date in the past', () => {
      expectInvalidField(
        {
          startDateTime: '2026-12-31T10:00',
        },
        'startDateTime',
      )
    })

    it('rejects a start date equal to the current time', () => {
      expectInvalidField(
        {
          startDateTime: '2027-01-01T10:00',
        },
        'startDateTime',
      )
    })

    it('rejects an end date before the start date', () => {
      expectInvalidField(
        {
          endDateTime: '2027-07-15T09:00',
        },
        'endDateTime',
      )
    })

    it('rejects identical start and end dates', () => {
      expectInvalidField(
        {
          endDateTime: '2027-07-15T10:00',
        },
        'endDateTime',
      )
    })

    it('rejects an invalid calendar date', () => {
      expectInvalidField(
        {
          startDateTime: '2027-02-30T10:00',
        },
        'startDateTime',
      )
    })

    it('rejects an invalid end time', () => {
      expectInvalidField(
        {
          endDateTime: '2027-07-15T25:00',
        },
        'endDateTime',
      )
    })

    it('rejects nonexistent spring DST time', () => {
      expectInvalidField(
        {
          startDateTime: '2027-03-28T01:30',
          endDateTime: '2027-03-28T03:30',
        },
        'startDateTime',
      )
    })

    it('rejects ambiguous autumn DST time', () => {
      expectInvalidField(
        {
          startDateTime: '2027-10-31T00:30',
          endDateTime: '2027-10-31T01:30',
        },
        'endDateTime',
      )
    })

    it('accepts bookings spanning midnight', () => {
      const result = createRequestSchema.safeParse(
        createValidRequestForm({
          startDateTime: '2027-07-15T23:00',
          endDateTime: '2027-07-16T02:00',
        }),
      )

      expect(result.success).toBe(true)
    })

    it('accepts a start date one minute in the future', () => {
      const result = createRequestSchema.safeParse(
        createValidRequestForm({
          startDateTime: '2027-01-01T10:01',
          endDateTime: '2027-01-01T11:00',
        }),
      )

      expect(result.success).toBe(true)
    })
  })

  describe('clinical requirements', () => {
    it.each([
      ['yes', 'yes'],
      ['yes', 'no'],
      ['no', 'yes'],
      ['no', 'no'],
    ])(
      'accepts sink=%s and couch=%s',
      (requiresSink, requiresClinicalCouch) => {
        const result = createRequestSchema.safeParse(
          createValidRequestForm({
            requiresSink,
            requiresClinicalCouch,
          }),
        )

        expect(result.success).toBe(true)
      },
    )

    it.each([
      '',
      'maybe',
      'true',
      'false',
      'YES',
    ])('rejects invalid sink selection "%s"', (value) => {
      expectInvalidField(
        { requiresSink: value },
        'requiresSink',
      )
    })

    it.each([
      '',
      'maybe',
      'true',
      'false',
      'NO',
    ])('rejects invalid couch selection "%s"', (value) => {
      expectInvalidField(
        { requiresClinicalCouch: value },
        'requiresClinicalCouch',
      )
    })

    it('rejects additional requirements exceeding 2000 characters', () => {
      expectInvalidField(
        {
          additionalRequirements: 'A'.repeat(2001),
        },
        'additionalRequirements',
      )
    })

    it('accepts exactly 2000 additional requirement characters', () => {
      const result = createRequestSchema.safeParse(
        createValidRequestForm({
          additionalRequirements: 'A'.repeat(2000),
        }),
      )

      expect(result.success).toBe(true)
    })
  })

  describe('terms and conditions', () => {
    it('rejects unaccepted terms', () => {
      expectInvalidField(
        { termsAccepted: false },
        'termsAccepted',
      )
    })

    it('accepts explicitly accepted terms', () => {
      const result = createRequestSchema.safeParse(
        createValidRequestForm({
          termsAccepted: true,
        }),
      )

      expect(result.success).toBe(true)
    })
  })
})
