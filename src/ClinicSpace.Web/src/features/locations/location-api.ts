import { apiRequest } from '../../lib/api-client'
import type { LocationOption } from '../../types/location'

export function getRegions(
  signal?: AbortSignal,
): Promise<LocationOption[]> {
  return apiRequest<LocationOption[]>(
    '/locations/regions',
    { signal },
  )
}

export function getSites(
  regionId: number,
  signal?: AbortSignal,
): Promise<LocationOption[]> {
  return apiRequest<LocationOption[]>(
    `/locations/regions/${regionId}/sites`,
    { signal },
  )
}

export function getBuildings(
  siteId: number,
  signal?: AbortSignal,
): Promise<LocationOption[]> {
  return apiRequest<LocationOption[]>(
    `/locations/sites/${siteId}/buildings`,
    { signal },
  )
}