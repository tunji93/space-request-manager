
import type {
  SpaceRequestDetails,
} from '../types/request'

import type {
  RequestDecision,
  ProcessDecisionResponse,
} from '../types/admin'

export function createDecisionRequest(
  overrides: Partial<SpaceRequestDetails> = {},
): SpaceRequestDetails {
  return {
    id: 501,

    requesterName: 'Test Requester',
    requesterEmail: 'requester@example.test',

    costCode: 'CC-001',
    budgetHolderName: 'Test Budget Holder',
    budgetHolderEmail: 'budget@example.test',

    regionId: 1,
    regionName: 'Staffordshire',

    siteId: 11,
    siteName: 'Stafford Community Health Hub',

    buildingId: 111,
    buildingName: 'Alder House',

    startDateTime: '2027-07-15T09:00:00Z',
    endDateTime: '2027-07-15T11:00:00Z',

    requiresSink: true,
    requiresClinicalCouch: false,

    additionalRequirements: null,

    status: 'Submitted',

    termsAcceptedAt: '2027-01-01T09:00:00Z',
    createdAt: '2027-01-01T09:00:00Z',
    updatedAt: '2027-01-01T09:00:00Z',

    processedAt: null,
    processedByName: null,

    ...overrides,
  }
}

export function createDecisionResponse(
  decision: RequestDecision = 'Accepted',
  overrides: Partial<ProcessDecisionResponse> = {},
): ProcessDecisionResponse {
  return {
    id: 501,

    status: decision,

    processedByName: 'Test Administrator',

    processedAt: '2027-01-02T10:00:00Z',

    updatedAt: '2027-01-02T10:00:00Z',

    notificationGenerated: true,

    ...overrides,
  }
}
