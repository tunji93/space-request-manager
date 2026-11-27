import type {
  SpaceRequestSummary,
} from '../../types/request'

import type {
  StatusFilter,
} from '../../components/ui/RequestFilters'

export function filterRequests(
  requests: SpaceRequestSummary[],
  search: string,
  status: StatusFilter,
): SpaceRequestSummary[] {
  const searchTerm = search.trim().toLowerCase()

  return requests.filter((request) => {
    const matchesStatus =
      status === 'All' ||
      request.status === status

    const searchableFields = [
      String(request.id),
      `#${request.id}`,
      request.regionName,
      request.siteName,
      request.buildingName,
    ]

    const matchesSearch =
      !searchTerm ||
      searchableFields.some((field) =>
        field.toLowerCase().includes(searchTerm),
      )

    return matchesStatus && matchesSearch
  })
}