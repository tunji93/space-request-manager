import { apiRequest } from '../../lib/api-client'

import type {
  CreateSpaceRequest,
  SpaceRequestDetails,
  SpaceRequestSummary,
} from '../../types/request'

export function createSpaceRequest(
  request: CreateSpaceRequest,
): Promise<SpaceRequestDetails> {
  return apiRequest<SpaceRequestDetails>(
    '/requests',
    {
      method: 'POST',
      body: request,
    },
  )
}

export function getMyRequests(
  signal?: AbortSignal,
): Promise<SpaceRequestSummary[]> {
  return apiRequest<SpaceRequestSummary[]>(
    '/requests/me',
    { signal },
  )
}

export function getRequestDetails(
  id: number,
  signal?: AbortSignal,
): Promise<SpaceRequestDetails> {
  return apiRequest<SpaceRequestDetails>(
    `/requests/${id}`,
    { signal },
  )
}