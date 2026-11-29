import {
  useFormContext,
  useWatch,
} from 'react-hook-form'

import {
  useRegions,
  useSites,
  useBuildings,
} from '../locations/use-locations'

import {
  LocationSelect,
} from '../locations/LocationSelect'

import type {
  CreateRequestFormValues,
} from './create-request-schema'

export function LocationFields() {
  const {
    register,
    control,
    setValue,
    clearErrors,
    formState: {
      errors,
      isSubmitting,
    },
  } = useFormContext<CreateRequestFormValues>()

  const regionId = useWatch({
    control,
    name: 'regionId',
  })

  const siteId = useWatch({
    control,
    name: 'siteId',
  })

  const regionsQuery = useRegions()

  const sitesQuery = useSites(
    Number(regionId),
  )

  const buildingsQuery = useBuildings(
    Number(siteId),
  )

  const regionRegistration = register('regionId')

  const siteRegistration = register('siteId')

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <LocationSelect
        {...regionRegistration}
        id="regionId"
        label="Region"
        placeholder="Select a region"
        options={regionsQuery.data ?? []}
        loading={regionsQuery.isLoading}
        loadError={regionsQuery.isError}
        error={errors.regionId?.message}
        disabled={isSubmitting}
        onRetry={() => void regionsQuery.refetch()}
        onChange={(event) => {
          void regionRegistration.onChange(event)

          setValue('siteId', '', {
            shouldDirty: true,
          })

          setValue('buildingId', '', {
            shouldDirty: true,
          })

          clearErrors([
            'siteId',
            'buildingId',
          ])
        }}
      />

      <LocationSelect
        {...siteRegistration}
        id="siteId"
        label="Site"
        placeholder={
          regionId
            ? 'Select a site'
            : 'Select a region first'
        }
        options={
          regionId
            ? sitesQuery.data ?? []
            : []
        }
        loading={sitesQuery.isLoading}
        loadError={sitesQuery.isError}
        error={errors.siteId?.message}
        disabled={
          !regionId ||
          isSubmitting ||
          regionsQuery.isError
        }
        onRetry={() => void sitesQuery.refetch()}
        onChange={(event) => {
          void siteRegistration.onChange(event)

          setValue('buildingId', '', {
            shouldDirty: true,
          })

          clearErrors('buildingId')
        }}
      />

      <LocationSelect
        {...register('buildingId')}
        id="buildingId"
        label="Building"
        placeholder={
          siteId
            ? 'Select a building'
            : 'Select a site first'
        }
        options={
          siteId
            ? buildingsQuery.data ?? []
            : []
        }
        loading={buildingsQuery.isLoading}
        loadError={buildingsQuery.isError}
        error={errors.buildingId?.message}
        disabled={
          !siteId ||
          isSubmitting ||
          regionsQuery.isError ||
          sitesQuery.isError
        }
        onRetry={() => void buildingsQuery.refetch()}
      />
    </div>
  )
}