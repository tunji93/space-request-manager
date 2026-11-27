export const requestQueryKeys = {
  all: ['requests'] as const,

  lists: () =>
    [...requestQueryKeys.all, 'list'] as const,

  myRequests: (userId: string) =>
    [...requestQueryKeys.lists(), userId] as const,

  details: () =>
    [...requestQueryKeys.all, 'detail'] as const,

  detail: (userId: string, requestId: number) =>
    [
      ...requestQueryKeys.details(),
      userId,
      requestId,
    ] as const,
}