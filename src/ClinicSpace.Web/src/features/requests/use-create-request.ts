import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import { useAuth } from '../auth/use-auth'

import { createSpaceRequest } from './request-api'

import { requestQueryKeys } from './request-query-keys'

export function useCreateRequest() {
  const queryClient = useQueryClient()

  const { user } = useAuth()

  return useMutation({
    mutationFn: createSpaceRequest,

    retry: false,

    onSuccess: async (request) => {
      if (!user) {
        return
      }

      queryClient.setQueryData(
        requestQueryKeys.detail(
          user.id,
          request.id,
        ),
        request,
      )

      await queryClient.invalidateQueries({
        queryKey: requestQueryKeys.myRequests(
          user.id,
        ),
      })
    },
  })
}