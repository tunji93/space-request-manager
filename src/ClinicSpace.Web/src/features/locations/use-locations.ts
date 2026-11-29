import { useQuery } from '@tanstack/react-query'

import { useAuth } from '../auth/use-auth'

import {
  getRegions,
  getSites,
  getBuildings,
} from './location-api'

import { locationQueryKeys } from './location-query-keys'

const LOCATION_STALE_TIME = 5 * 60 * 1000

export function useRegions() {
  const { isAuthenticated } = useAuth()

  return useQuery({
    queryKey: locationQueryKeys.regions(),

    queryFn: ({ signal }) =>
      getRegions(signal),

    enabled: isAuthenticated,

    staleTime: LOCATION_STALE_TIME,
  })
}

export function useSites(regionId: number) {
  const { isAuthenticated } = useAuth()

  return useQuery({
    queryKey: locationQueryKeys.sites(regionId),

    queryFn: ({ signal }) =>
      getSites(regionId, signal),

    enabled:
      isAuthenticated &&
      Number.isSafeInteger(regionId) &&
      regionId > 0,

    staleTime: LOCATION_STALE_TIME,
  })
}

export function useBuildings(siteId: number) {
  const { isAuthenticated } = useAuth()

  return useQuery({
    queryKey: locationQueryKeys.buildings(siteId),

    queryFn: ({ signal }) =>
      getBuildings(siteId, signal),

    enabled:
      isAuthenticated &&
      Number.isSafeInteger(siteId) &&
      siteId > 0,

    staleTime: LOCATION_STALE_TIME,
  })
}