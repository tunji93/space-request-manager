
import type {
  CreateRequestFormValues,
} from '../features/requests/create-request-schema'

export function createValidRequestForm(
  overrides: Partial<CreateRequestFormValues> = {},
): CreateRequestFormValues {
  return {
    costCode: 'CC-TEST-001',

    budgetHolderName: 'Test Budget Holder',

    budgetHolderEmail: 'budgetholder@example.test',

    regionId: '1',

    siteId: '2',

    buildingId: '3',

    startDateTime: '2027-07-15T10:00',

    endDateTime: '2027-07-15T12:00',

    requiresSink: 'yes',

    requiresClinicalCouch: 'no',

    additionalRequirements:
      'Accessible clinical space required.',

    termsAccepted: true,

    ...overrides,
  }
}
