export const adminQueryKeys = {
  all: ['admin', 'requests'] as const,

  lists: () =>
    [...adminQueryKeys.all, 'list'] as const,

  list: (userId: string) =>
    [...adminQueryKeys.lists(), userId] as const,

  details: () =>
    [...adminQueryKeys.all, 'detail'] as const,

  detail: (userId: string, requestId: number) =>
    [...adminQueryKeys.details(), userId, requestId] as const,
};