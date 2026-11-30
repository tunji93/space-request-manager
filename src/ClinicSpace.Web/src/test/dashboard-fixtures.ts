
import type {
  SpaceRequestSummary,
} from '../types/request'

import type {
  AdminRequestSummary,
} from '../types/admin'

export function createRequesterRequests():
  SpaceRequestSummary[] {
  return [
    {
      id: 101,
      regionName: 'Staffordshire',
      siteName: 'Stafford Community Health Hub',
      buildingName: 'Alder House',
      startDateTime: '2027-07-15T09:00:00Z',
      endDateTime: '2027-07-15T11:00:00Z',
      status: 'Submitted',
      createdAt: '2027-01-03T10:00:00Z',
    },
    {
      id: 102,
      regionName: 'Shropshire',
      siteName: 'Shrewsbury Integrated Care Centre',
      buildingName: 'Oak House',
      startDateTime: '2027-07-16T09:00:00Z',
      endDateTime: '2027-07-16T11:00:00Z',
      status: 'Accepted',
      createdAt: '2027-01-02T10:00:00Z',
    },
    {
      id: 103,
      regionName: 'Staffordshire',
      siteName: 'Cannock Wellbeing Campus',
      buildingName: 'Cedar House',
      startDateTime: '2027-07-17T09:00:00Z',
      endDateTime: '2027-07-17T11:00:00Z',
      status: 'Rejected',
      createdAt: '2027-01-01T10:00:00Z',
    },
  ]
}

export function createAdminRequests():
  AdminRequestSummary[] {
  const requests = createRequesterRequests()

  return [
    {
      ...requests[0],
      requesterName: 'Alice Morgan',
      requesterEmail: 'alice@example.test',
      costCode: 'CC-001',
      processedAt: null,
      processedByName: null,
    },
    {
      ...requests[1],
      requesterName: 'James Wilson',
      requesterEmail: 'james@example.test',
      costCode: 'CC-002',
      processedAt: '2027-01-04T10:00:00Z',
      processedByName: 'Test Administrator',
    },
    {
      ...requests[2],
      requesterName: 'Alice Morgan',
      requesterEmail: 'alice@example.test',
      costCode: 'CC-003',
      processedAt: '2027-01-04T11:00:00Z',
      processedByName: 'Test Administrator',
    },
  ]
}
