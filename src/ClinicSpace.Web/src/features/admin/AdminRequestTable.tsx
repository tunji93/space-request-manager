import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { StatusBadge } from '../../components/ui/StatusBadge';

import type { AdminRequestSummary } from '../../types/admin';

import {
  formatDate,
  formatDateTime,
} from '../../utils/date';

interface AdminRequestTableProps {
  requests: AdminRequestSummary[];
}

const headerClassName =
  'px-4 py-3 text-left text-sm font-semibold text-nhs-text';

const cellClassName =
  'px-4 py-4 align-top text-sm text-nhs-text';

export function AdminRequestTable({
  requests,
}: AdminRequestTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-nhs-border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse">
          <caption className="sr-only">
            Clinical space booking requests
          </caption>

          <thead className="border-b border-nhs-border bg-nhs-background">
            <tr>
              <th scope="col" className={headerClassName}>
                Request
              </th>

              <th scope="col" className={headerClassName}>
                Requester
              </th>

              <th scope="col" className={headerClassName}>
                Location
              </th>

              <th scope="col" className={headerClassName}>
                Booking period
              </th>

              <th scope="col" className={headerClassName}>
                Submitted
              </th>

              <th scope="col" className={headerClassName}>
                Status
              </th>

              <th scope="col" className={headerClassName}>
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-nhs-border">
            {requests.map((request) => (
              <tr
                key={request.id}
                className="transition-colors hover:bg-nhs-background/50"
              >
                <td className={cellClassName}>
                  <p className="font-semibold">
                    #{request.id}
                  </p>

                  <p className="mt-1 text-nhs-muted">
                    {request.costCode}
                  </p>
                </td>

                <td className={cellClassName}>
                  <p className="font-medium">
                    {request.requesterName}
                  </p>

                  <p className="mt-1 break-all text-xs text-nhs-muted">
                    {request.requesterEmail}
                  </p>
                </td>

                <td className={cellClassName}>
                  <p className="font-medium">
                    {request.buildingName}
                  </p>

                  <p className="mt-1 text-xs text-nhs-muted">
                    {request.siteName}
                  </p>

                  <p className="mt-1 text-xs text-nhs-muted">
                    {request.regionName}
                  </p>
                </td>

                <td className={cellClassName}>
                  <p className="whitespace-nowrap">
                    {formatDateTime(request.startDateTime)}
                  </p>

                  <p className="my-1 text-xs text-nhs-muted">
                    to
                  </p>

                  <p className="whitespace-nowrap">
                    {formatDateTime(request.endDateTime)}
                  </p>
                </td>

                <td className={cellClassName}>
                  <p className="whitespace-nowrap">
                    {formatDate(request.createdAt)}
                  </p>
                </td>

                <td className={cellClassName}>
                  <StatusBadge status={request.status} />
                </td>

                <td className={cellClassName}>
                  <Link
                    to={`/admin/requests/${request.id}`}
                    aria-label={`${
                      request.status === 'Submitted'
                        ? 'Review'
                        : 'View'
                    } request ${request.id}`}
                    className="inline-flex items-center gap-2 whitespace-nowrap font-semibold text-nhs-blue hover:underline"
                  >
                    {request.status === 'Submitted'
                      ? 'Review'
                      : 'View'}

                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                    />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
