export type RequestStatus =
  | 'Submitted'
  | 'Accepted'
  | 'Rejected'

export interface CreateSpaceRequest {
  costCode: string
  budgetHolderName: string
  budgetHolderEmail: string

  regionId: number
  siteId: number
  buildingId: number

  startDateTime: string
  endDateTime: string

  requiresSink: boolean
  requiresClinicalCouch: boolean

  additionalRequirements?: string
  termsAccepted: boolean
}

export interface SpaceRequestSummary {
  id: number

  regionName: string
  siteName: string
  buildingName: string

  startDateTime: string
  endDateTime: string

  status: RequestStatus
  createdAt: string
}

export interface SpaceRequestDetails
  extends SpaceRequestSummary {
  requesterName: string
  requesterEmail: string

  costCode: string
  budgetHolderName: string
  budgetHolderEmail: string

  regionId: number
  siteId: number
  buildingId: number

  requiresSink: boolean
  requiresClinicalCouch: boolean

  additionalRequirements: string | null

  termsAcceptedAt: string
  updatedAt: string

  processedAt: string | null
  processedByName: string | null
}