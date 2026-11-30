
import {
  describe,
  expect,
  it,
} from 'vitest'

import {
  toCreateSpaceRequest,
} from './create-request-mapper'

import {
  createValidRequestForm,
} from '../../test/request-fixtures'

describe('toCreateSpaceRequest', () => {
  it('maps the complete form to the API contract', () => {
    const result = toCreateSpaceRequest(
      createValidRequestForm(),
    )

    expect(result).toEqual({
      costCode: 'CC-TEST-001',

      budgetHolderName: 'Test Budget Holder',

      budgetHolderEmail: 'budgetholder@example.test',

      regionId: 1,

      siteId: 2,

      buildingId: 3,

      startDateTime: '2027-07-15T09:00:00Z',

      endDateTime: '2027-07-15T11:00:00Z',

      requiresSink: true,

      requiresClinicalCouch: false,

      additionalRequirements:
        'Accessible clinical space required.',

      termsAccepted: true,
    })
  })

  it('converts location IDs to numbers', () => {
    const result = toCreateSpaceRequest(
      createValidRequestForm({
        regionId: '10',
        siteId: '20',
        buildingId: '30',
      }),
    )

    expect(result.regionId).toBe(10)

    expect(result.siteId).toBe(20)

    expect(result.buildingId).toBe(30)
  })

  it('trims budget information', () => {
    const result = toCreateSpaceRequest(
      createValidRequestForm({
        costCode: '  CC-001  ',
        budgetHolderName: '  Test Holder  ',
        budgetHolderEmail: '  holder@example.test  ',
      }),
    )

    expect(result.costCode).toBe('CC-001')

    expect(result.budgetHolderName).toBe(
      'Test Holder',
    )

    expect(result.budgetHolderEmail).toBe(
      'holder@example.test',
    )
  })

  it('converts winter booking dates to UTC', () => {
    const result = toCreateSpaceRequest(
      createValidRequestForm({
        startDateTime: '2027-01-15T10:00',
        endDateTime: '2027-01-15T12:00',
      }),
    )

    expect(result.startDateTime).toBe(
      '2027-01-15T10:00:00Z',
    )

    expect(result.endDateTime).toBe(
      '2027-01-15T12:00:00Z',
    )
  })

  it('converts summer booking dates to UTC', () => {
    const result = toCreateSpaceRequest(
      createValidRequestForm({
        startDateTime: '2027-07-15T10:00',
        endDateTime: '2027-07-15T12:00',
      }),
    )

    expect(result.startDateTime).toBe(
      '2027-07-15T09:00:00Z',
    )

    expect(result.endDateTime).toBe(
      '2027-07-15T11:00:00Z',
    )
  })

  it.each([
    ['yes', 'yes', true, true],
    ['yes', 'no', true, false],
    ['no', 'yes', false, true],
    ['no', 'no', false, false],
  ] as const)(
    'maps sink=%s and couch=%s to booleans',
    (
      requiresSink,
      requiresClinicalCouch,
      expectedSink,
      expectedCouch,
    ) => {
      const result = toCreateSpaceRequest(
        createValidRequestForm({
          requiresSink,
          requiresClinicalCouch,
        }),
      )

      expect(result.requiresSink).toBe(expectedSink)

      expect(result.requiresClinicalCouch).toBe(
        expectedCouch,
      )
    },
  )

  it('trims additional requirements', () => {
    const result = toCreateSpaceRequest(
      createValidRequestForm({
        additionalRequirements: '  Accessible room  ',
      }),
    )

    expect(result.additionalRequirements).toBe(
      'Accessible room',
    )
  })

  it.each([
    '',
    '   ',
  ])(
    'omits empty additional requirements "%s" from JSON',
    (value) => {
      const result = toCreateSpaceRequest(
        createValidRequestForm({
          additionalRequirements: value,
        }),
      )

      expect(result.additionalRequirements).toBeUndefined()

      expect(JSON.stringify(result)).not.toContain(
        '"additionalRequirements"',
      )
    },
  )

  it('preserves terms acceptance', () => {
    const result = toCreateSpaceRequest(
      createValidRequestForm({
        termsAccepted: true,
      }),
    )

    expect(result.termsAccepted).toBe(true)
  })

  it('does not mutate the original form values', () => {
    const values = createValidRequestForm({
      costCode: '  CC-001  ',
    })

    const original = { ...values }

    toCreateSpaceRequest(values)

    expect(values).toEqual(original)
  })

  it('does not include server-controlled fields', () => {
    const result = toCreateSpaceRequest(
      createValidRequestForm(),
    )

    expect(result).not.toHaveProperty('id')

    expect(result).not.toHaveProperty('requesterId')

    expect(result).not.toHaveProperty('requesterName')

    expect(result).not.toHaveProperty('requesterEmail')

    expect(result).not.toHaveProperty('status')

    expect(result).not.toHaveProperty('createdAt')

    expect(result).not.toHaveProperty('updatedAt')

    expect(result).not.toHaveProperty('processedAt')

    expect(result).not.toHaveProperty('processedById')

    expect(result).not.toHaveProperty('version')
  })
})
