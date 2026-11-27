import { apiRequest } from '../../lib/api-client'

import type {
  AdminRequestSummary,
  RequestDecision,
  ProcessDecisionResponse,
} from '../../types/admin'

import type {
  SpaceRequestDetails,
} from '../../types/request'

export function getAllRequests(
  signal?: AbortSignal,
): Promise<AdminRequestSummary[]> {
  return apiRequest<AdminRequestSummary[]>(
    '/admin/requests',
    { signal },
  )
}

export function getAdminRequestDetails(
  id: number,
  signal?: AbortSignal,
): Promise<SpaceRequestDetails> {
  return apiRequest<SpaceRequestDetails>(
    `/admin/requests/${id}`,
    { signal },
  )
}

export function processRequestDecision(
  id: number,
  decision: RequestDecision,
): Promise<ProcessDecisionResponse> {
  return apiRequest<ProcessDecisionResponse>(
    `/admin/requests/${id}/decision`,
    {
      method: 'PATCH',
      body: { decision },
    },
  )
}