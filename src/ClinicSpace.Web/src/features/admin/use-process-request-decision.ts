import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '../auth/use-auth';

import { ApiError } from '../../lib/api-error';

import type { RequestDecision } from '../../types/admin';

import type {
  SpaceRequestDetails,
} from '../../types/request';

import { processRequestDecision } from './admin-api';

import { adminQueryKeys } from './admin-query-keys';

interface ProcessRequestDecisionVariables {
  requestId: number;
  decision: RequestDecision;
}

export function useProcessRequestDecision() {
  const queryClient = useQueryClient();

  const { user } = useAuth();

  return useMutation({
    mutationFn: ({
      requestId,
      decision,
    }: ProcessRequestDecisionVariables) =>
      processRequestDecision(requestId, decision),

    retry: false,

    onSuccess: async (result, variables) => {
      if (!user) {
        return;
      }

      const detailKey = adminQueryKeys.detail(
        user.id,
        variables.requestId,
      );

      const listKey = adminQueryKeys.list(user.id);

      await Promise.all([
        queryClient.cancelQueries({
          queryKey: detailKey,
        }),

        queryClient.cancelQueries({
          queryKey: listKey,
        }),
      ]);

      queryClient.setQueryData<SpaceRequestDetails>(
        detailKey,
        (previous) => {
          if (!previous) {
            return previous;
          }

          return {
            ...previous,
            status: result.status,
            processedByName: result.processedByName,
            processedAt: result.processedAt,
            updatedAt: result.updatedAt,
          };
        },
      );

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: detailKey,
        }),

        queryClient.invalidateQueries({
          queryKey: listKey,
        }),
      ]);
    },

    onError: async (error, variables) => {
      if (!user) {
        return;
      }

      if (
        error instanceof ApiError &&
        error.status === 409
      ) {
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: adminQueryKeys.detail(
              user.id,
              variables.requestId,
            ),
          }),

          queryClient.invalidateQueries({
            queryKey: adminQueryKeys.list(user.id),
          }),
        ]);
      }
    },
  });
}