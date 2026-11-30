
import type {
  LocationOption,
} from '../types/location'

export const testRegions: LocationOption[] = [
  {
    id: 1,
    name: 'Staffordshire',
  },
  {
    id: 2,
    name: 'Shropshire',
  },
]

export const testSites: Record<
  number,
  LocationOption[]
> = {
  1: [
    {
      id: 11,
      name: 'Stafford Community Health Hub',
    },
    {
      id: 12,
      name: 'Cannock Wellbeing Campus',
    },
  ],
  2: [
    {
      id: 21,
      name: 'Shrewsbury Integrated Care Centre',
    },
  ],
}

export const testBuildings: Record<
  number,
  LocationOption[]
> = {
  11: [
    {
      id: 111,
      name: 'Alder House',
    },
    {
      id: 112,
      name: 'Birch House',
    },
  ],
  12: [
    {
      id: 121,
      name: 'Cedar House',
    },
  ],
  21: [
    {
      id: 211,
      name: 'Oak House',
    },
  ],
}
