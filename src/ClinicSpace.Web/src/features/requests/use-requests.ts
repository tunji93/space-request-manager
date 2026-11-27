import { useQuery } from '@tanstack/react-query'

import { useAuth } from '../auth/use-auth'

import {
  getMyRequests,
  getRequestDetails,
} from './request-api'

import {
  requestQueryKeys,
} from './request-query-keys'

export function useMyRequests() {
  const { user, hasRole } = useAuth()

  return useQuery({
    queryKey: requestQueryKeys.myRequests(
      user?.id ?? '',
    ),

    queryFn: ({ signal }) =>
      getMyRequests(signal),

    enabled: !!user && hasRole('Requester'),
  })
}

export function useRequestDetails(
  requestId: number,
) {
  const { user, hasRole } = useAuth()

  return useQuery({
    queryKey: requestQueryKeys.detail(
      user?.id ?? '',
      requestId,
    ),

    queryFn: ({ signal }) =>
      getRequestDetails(requestId, signal),

    enabled:
      !!user &&
      hasRole('Requester') &&
      Number.isSafeInteger(requestId) &&
      requestId > 0,
  })
}