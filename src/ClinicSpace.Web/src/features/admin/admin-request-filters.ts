import type { AdminRequestSummary } from '../../types/admin';
import type { RequestStatus } from '../../types/request';

export type AdminStatusFilter = 'All' | RequestStatus;

export function filterAdminRequests(
  requests: AdminRequestSummary[],
  search: string,
  status: AdminStatusFilter,
): AdminRequestSummary[] {
  const normalizedSearch = search.trim().toLowerCase();

  return requests.filter((request) => {
    const matchesStatus =
      status === 'All' || request.status === status;

    if (!matchesStatus) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    const searchableValues = [
      String(request.id),
      `#${request.id}`,
      request.requesterName,
      request.requesterEmail,
      request.costCode,
      request.regionName,
      request.siteName,
      request.buildingName,
    ];

    return searchableValues.some((value) =>
      value.toLowerCase().includes(normalizedSearch),
    );
  });
}