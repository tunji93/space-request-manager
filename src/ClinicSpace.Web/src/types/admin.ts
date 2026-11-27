import type {
  RequestStatus,
  SpaceRequestSummary,
} from './request'

export interface AdminRequestSummary
  extends SpaceRequestSummary {
  requesterName: string
  requesterEmail: string
  costCode: string

  processedAt: string | null
  processedByName: string | null
}

export type RequestDecision = Extract<
  RequestStatus,
  'Accepted' | 'Rejected'
>

export interface ProcessDecisionRequest {
  decision: RequestDecision
}

export interface ProcessDecisionResponse {
  id: number
  status: RequestDecision
  processedByName: string
  processedAt: string
  updatedAt: string
  notificationGenerated: boolean
}