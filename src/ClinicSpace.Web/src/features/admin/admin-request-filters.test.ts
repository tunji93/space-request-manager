
import {
  describe,
  expect,
  it,
} from 'vitest'

import {
  filterAdminRequests,
} from './admin-request-filters'

import type {
  AdminStatusFilter,
} from './admin-request-filters'

import {
  createAdminRequests,
} from '../../test/dashboard-fixtures'

describe('filterAdminRequests', () => {
  describe('basic filtering', () => {
    it('returns an empty array for an empty request list', () => {
      expect(
        filterAdminRequests([], '', 'All'),
      ).toEqual([])
    })

    it('returns all requests without filters', () => {
      const requests = createAdminRequests()

      expect(
        filterAdminRequests(requests, '', 'All'),
      ).toEqual(requests)
    })

    it('treats whitespace-only search as empty', () => {
      const requests = createAdminRequests()

      expect(
        filterAdminRequests(requests, '   ', 'All'),
      ).toEqual(requests)
    })
  })

  describe('search filtering', () => {
    it.each([
      ['101', [101]],
      ['#102', [102]],
      ['Alice Morgan', [101, 103]],
      ['James Wilson', [102]],
      ['alice@example.test', [101, 103]],
      ['james@example.test', [102]],
      ['example.test', [101, 102, 103]],
      ['CC-001', [101]],
      ['CC-002', [102]],
      ['CC-003', [103]],
      ['Staffordshire', [101, 103]],
      ['Shropshire', [102]],
      ['Stafford Community Health Hub', [101]],
      ['Shrewsbury Integrated Care Centre', [102]],
      ['Cannock Wellbeing Campus', [103]],
      ['Alder House', [101]],
      ['Oak House', [102]],
      ['Cedar House', [103]],
      ['ALICE MORGAN', [101, 103]],
      ['jAmEs', [102]],
      ['cc-002', [102]],
      ['  Alice  ', [101, 103]],
      ['house', [101, 102, 103]],
      ['nonexistent requester', []],
    ] as const)(
      'returns matching requests for search "%s"',
      (search, expectedIds) => {
        const result = filterAdminRequests(
          createAdminRequests(),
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
    const cases: [AdminStatusFilter, number[]][] = [
      ['All', [101, 102, 103]],
      ['Submitted', [101]],
      ['Accepted', [102]],
      ['Rejected', [103]],
    ]

    it.each(cases)(
      'returns requests with status %s',
      (status, expectedIds) => {
        const result = filterAdminRequests(
          createAdminRequests(),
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
    it('combines requester name and submitted status', () => {
      const result = filterAdminRequests(
        createAdminRequests(),
        'Alice',
        'Submitted',
      )

      expect(
        result.map((request) => request.id),
      ).toEqual([101])
    })

    it('combines requester name and rejected status', () => {
      const result = filterAdminRequests(
        createAdminRequests(),
        'Alice',
        'Rejected',
      )

      expect(
        result.map((request) => request.id),
      ).toEqual([103])
    })

    it('combines requester email and accepted status', () => {
      const result = filterAdminRequests(
        createAdminRequests(),
        'james@example.test',
        'Accepted',
      )

      expect(
        result.map((request) => request.id),
      ).toEqual([102])
    })

    it('combines cost code and status', () => {
      const result = filterAdminRequests(
        createAdminRequests(),
        'CC-003',
        'Rejected',
      )

      expect(
        result.map((request) => request.id),
      ).toEqual([103])
    })

    it('returns no results when only search matches', () => {
      expect(
        filterAdminRequests(
          createAdminRequests(),
          'Alice',
          'Accepted',
        ),
      ).toEqual([])
    })

    it('returns no results when only status matches', () => {
      expect(
        filterAdminRequests(
          createAdminRequests(),
          'nonexistent',
          'Submitted',
        ),
      ).toEqual([])
    })
  })

  describe('data integrity', () => {
    it('preserves the original request ordering', () => {
      const requests =
        createAdminRequests().reverse()

      const result = filterAdminRequests(
        requests,
        'house',
        'All',
      )

      expect(
        result.map((request) => request.id),
      ).toEqual([103, 102, 101])
    })

    it('does not mutate the input array or objects', () => {
      const requests = createAdminRequests()

      const original = structuredClone(requests)

      filterAdminRequests(
        requests,
        'Alice',
        'Submitted',
      )

      expect(requests).toEqual(original)
    })

    it('returns a new array', () => {
      const requests = createAdminRequests()

      const result = filterAdminRequests(
        requests,
        '',
        'All',
      )

      expect(result).not.toBe(requests)

      expect(result).toEqual(requests)
    })
  })
})
