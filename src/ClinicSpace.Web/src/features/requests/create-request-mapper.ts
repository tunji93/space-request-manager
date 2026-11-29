import type {
  CreateSpaceRequest,
} from '../../types/request'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

import {
  bookingDateToUtc,
} from '../../utils/booking-date'

export function toCreateSpaceRequest(
  values: CreateRequestFormValues,
): CreateSpaceRequest {
  return {
    costCode: values.costCode.trim(),

    budgetHolderName:
      values.budgetHolderName.trim(),

    budgetHolderEmail:
      values.budgetHolderEmail.trim(),

    regionId: Number(values.regionId),

    siteId: Number(values.siteId),

    buildingId: Number(values.buildingId),

    startDateTime: bookingDateToUtc(
      values.startDateTime,
    ),

    endDateTime: bookingDateToUtc(
      values.endDateTime,
    ),

    requiresSink:
      values.requiresSink === 'yes',

    requiresClinicalCouch:
      values.requiresClinicalCouch === 'yes',

    additionalRequirements:
      values.additionalRequirements.trim() ||
      undefined,

    termsAccepted: values.termsAccepted,
  }
}