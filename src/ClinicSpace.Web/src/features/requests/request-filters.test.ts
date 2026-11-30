
import {
  describe,
  expect,
  it,
} from 'vitest'

import {
  filterRequests,
} from './request-filters'

import {
  createRequesterRequests,
} from '../../test/dashboard-fixtures'

import type {
  StatusFilter,
} from '../../components/ui/RequestFilters'

describe('filterRequests', () => {
  describe('basic filtering', () => {
    it('returns an empty array for an empty request list', () => {
      expect(
        filterRequests([], '', 'All'),
      ).toEqual([])
    })

    it('returns all requests without filters', () => {
      const requests = createRequesterRequests()

      expect(
        filterRequests(requests, '', 'All'),
      ).toEqual(requests)
    })

    it('treats whitespace-only search as empty', () => {
      const requests = createRequesterRequests()

      expect(
        filterRequests(requests, '   ', 'All'),
      ).toEqual(requests)
    })
  })

  describe('search filtering', () => {
    it.each([
      ['101', [101]],
      ['#102', [102]],
      ['Staffordshire', [101, 103]],
      ['Shropshire', [102]],
      ['Stafford Community Health Hub', [101]],
      ['Shrewsbury Integrated Care Centre', [102]],
      ['Cannock Wellbeing Campus', [103]],
      ['Alder House', [101]],
      ['Oak House', [102]],
      ['Cedar House', [103]],
      ['STAFFORDSHIRE', [101, 103]],
      ['aLdEr', [101]],
      ['  Cedar  ', [103]],
      ['house', [101, 102, 103]],
      ['nonexistent location', []],
    ] as const)(
      'returns matching requests for search "%s"',
      (search, expectedIds) => {
        const result = filterRequests(
          createRequesterRequests(),
          search,
          'All',
        )

        expect(
          result.map((request) => request.id),
        ).toEqual(expectedIds)
      },
    )
  })

  describe('status filtering', () => {
    const cases: [StatusFilter, number[]][] = [
      ['All', [101, 102, 103]],
      ['Submitted', [101]],
      ['Accepted', [102]],
      ['Rejected', [103]],
    ]

    it.each(cases)(
      'returns requests with status %s',
      (status, expectedIds) => {
        const result = filterRequests(
          createRequesterRequests(),
          '',
          status,
        )

        expect(
          result.map((request) => request.id),
        ).toEqual(expectedIds)
      },
    )
  })

  describe('combined filtering', () => {
    it('matches both search and status', () => {
      const result = filterRequests(
        createRequesterRequests(),
        'Staffordshire',
        'Submitted',
      )

      expect(
        result.map((request) => request.id),
      ).toEqual([101])
    })

    it('returns the rejected request matching a region', () => {
      const result = filterRequests(
        createRequesterRequests(),
        'Staffordshire',
        'Rejected',
      )

      expect(
        result.map((request) => request.id),
      ).toEqual([103])
    })

    it('returns no results when only search matches', () => {
      expect(
        filterRequests(
          createRequesterRequests(),
          'Alder House',
          'Accepted',
        ),
      ).toEqual([])
    })

    it('returns no results when only status matches', () => {
      expect(
        filterRequests(
          createRequesterRequests(),
          'nonexistent',
          'Accepted',
        ),
      ).toEqual([])
    })
  })

  describe('data integrity', () => {
    it('preserves the original request ordering', () => {
      const requests =
        createRequesterRequests().reverse()

      const result = filterRequests(
        requests,
        'house',
        'All',
      )

      expect(
        result.map((request) => request.id),
      ).toEqual([103, 102, 101])
    })

    it('does not mutate the input array or objects', () => {
      const requests = createRequesterRequests()

      const original = structuredClone(requests)

      filterRequests(
        requests,
        'Staffordshire',
        'Submitted',
      )

      expect(requests).toEqual(original)
    })

    it('returns a new array', () => {
      const requests = createRequesterRequests()

      const result = filterRequests(
        requests,
        '',
        'All',
      )

      expect(result).not.toBe(requests)

      expect(result).toEqual(requests)
    })
  })
})
