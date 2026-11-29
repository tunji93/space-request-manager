export const locationQueryKeys = {
  all: ['locations'] as const,

  regions: () =>
    [...locationQueryKeys.all, 'regions'] as const,

  sites: (regionId: number) =>
    [
      ...locationQueryKeys.all,
      'sites',
      regionId,
    ] as const,

  buildings: (siteId: number) =>
    [
      ...locationQueryKeys.all,
      'buildings',
      siteId,
    ] as const,
}