import type {
  SpaceRequestDetails,
} from '../../types/request'

import {
  DetailSection,
} from '../../components/ui/DetailSection'

import {
  DetailField,
} from '../../components/ui/DetailField'

import {
  StatusBadge,
} from '../../components/ui/StatusBadge'

import {
  formatDateTime,
} from '../../utils/date'

interface RequestDetailsProps {
  request: SpaceRequestDetails
}

export function RequestDetails({
  request,
}: RequestDetailsProps) {
  return (
    <div className="space-y-6">
      <DetailSection title="Requester information">
        <DetailField
          label="Requester name"
          value={request.requesterName}
        />

        <DetailField
          label="Email address"
          value={request.requesterEmail}
        />
      </DetailSection>

      <DetailSection title="Budget information">
        <DetailField
          label="Cost code"
          value={request.costCode}
        />

        <DetailField
          label="Budget holder name"
          value={request.budgetHolderName}
        />

        <DetailField
          label="Budget holder email"
          value={request.budgetHolderEmail}
          fullWidth
        />
      </DetailSection>

      <DetailSection title="Location and booking period">
        <DetailField
          label="Region"
          value={request.regionName}
        />

        <DetailField
          label="Site"
          value={request.siteName}
        />

        <DetailField
          label="Building"
          value={request.buildingName}
          fullWidth
        />

        <DetailField
          label="Start date and time (UK)"
          value={formatDateTime(
            request.startDateTime,
          )}
        />

        <DetailField
          label="End date and time (UK)"
          value={formatDateTime(
            request.endDateTime,
          )}
        />
      </DetailSection>

      <DetailSection title="Clinical requirements">
        <DetailField
          label="Sink required"
          value={request.requiresSink ? 'Yes' : 'No'}
        />

        <DetailField
          label="Clinical couch required"
          value={
            request.requiresClinicalCouch
              ? 'Yes'
              : 'No'
          }
        />

        <DetailField
          label="Additional requirements"
          value={
            request.additionalRequirements ||
            'None specified'
          }
          fullWidth
        />
      </DetailSection>

      <DetailSection title="Submission information">
        <DetailField
          label="Submitted at (UK)"
          value={formatDateTime(
            request.createdAt,
          )}
        />

        <DetailField
          label="Terms and conditions accepted at (UK)"
          value={formatDateTime(
            request.termsAcceptedAt,
          )}
        />

        <DetailField
          label="Last updated (UK)"
          value={formatDateTime(
            request.updatedAt,
          )}
        />
      </DetailSection>

      <DetailSection title="Administrator decision">
        <DetailField
          label="Status"
          value={
            <StatusBadge status={request.status} />
          }
        />

        {request.status === 'Submitted' ? (
          <DetailField
            label="Decision"
            value="Awaiting administrator review"
          />
        ) : (
          <>
            <DetailField
              label="Processed by"
              value={request.processedByName}
            />

            <DetailField
              label="Processed at (UK)"
              value={
                request.processedAt
                  ? formatDateTime(
                      request.processedAt,
                    )
                  : 'Not available'
              }
            />
          </>
        )}
      </DetailSection>
    </div>
  )
}