import { useQuery } from '@tanstack/react-query';

import { useAuth } from '../auth/use-auth';

import {
  getAllRequests,
  getAdminRequestDetails,
} from './admin-api';

import { adminQueryKeys } from './admin-query-keys';

export function useAdminRequests() {
  const { user, hasRole } = useAuth();

  return useQuery({
    queryKey: adminQueryKeys.list(user?.id ?? ''),

    queryFn: ({ signal }) => getAllRequests(signal),

    enabled: !!user && hasRole('Admin'),
  });
}

export function useAdminRequestDetails(requestId: number) {
  const { user, hasRole } = useAuth();

  const isValidRequestId =
    Number.isSafeInteger(requestId) &&
    requestId > 0 &&
    requestId <= 2147483647;

  return useQuery({
    queryKey: adminQueryKeys.detail(
      user?.id ?? '',
      requestId,
    ),

    queryFn: ({ signal }) =>
      getAdminRequestDetails(requestId, signal),

    enabled:
      !!user &&
      hasRole('Admin') &&
      isValidRequestId,
  });
}