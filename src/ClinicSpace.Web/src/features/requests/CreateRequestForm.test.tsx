
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'

import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import { AuthContext } from '../auth/auth-context'

import {
  createAuthContext,
  createAuthUser,
} from '../../test/auth-fixtures'

import {
  testRegions,
  testSites,
  testBuildings,
} from '../../test/location-fixtures'

import {
  getRegions,
  getSites,
  getBuildings,
} from '../locations/location-api'

import {
  createSpaceRequest,
} from './request-api'

import {
  requestQueryKeys,
} from './request-query-keys'

import type {
  SpaceRequestDetails,
} from '../../types/request'

import { ApiError } from '../../lib/api-error'

import {
  CreateRequestForm,
} from './CreateRequestForm'

vi.mock('../locations/location-api', () => ({
  getRegions: vi.fn(),
  getSites: vi.fn(),
  getBuildings: vi.fn(),
}))

vi.mock('./request-api', () => ({
  createSpaceRequest: vi.fn(),
}))

const requester = createAuthUser(['Requester'])

const bookingStart = '2099-07-15T10:00'
const bookingEnd = '2099-07-15T12:00'

const createdRequest: SpaceRequestDetails = {
  id: 501,

  requesterName: requester.fullName,
  requesterEmail: requester.email,

  costCode: 'CC-001',
  budgetHolderName: 'Test Budget Holder',
  budgetHolderEmail: 'budget@example.test',

  regionId: 1,
  regionName: 'Staffordshire',

  siteId: 11,
  siteName: 'Stafford Community Health Hub',

  buildingId: 111,
  buildingName: 'Alder House',

  startDateTime: '2099-07-15T09:00:00Z',
  endDateTime: '2099-07-15T11:00:00Z',

  requiresSink: true,
  requiresClinicalCouch: false,

  additionalRequirements: 'Accessible entrance',

  status: 'Submitted',

  termsAcceptedAt: '2027-01-01T09:00:00Z',
  createdAt: '2027-01-01T09:00:00Z',
  updatedAt: '2027-01-01T09:00:00Z',

  processedAt: null,
  processedByName: null,
}

function RequestDestination() {
  const location = useLocation()

  return (
    <>
      <h1>Request details</h1>

      <p>{location.pathname}</p>

      {location.state?.requestCreated && (
        <p>Request created successfully</p>
      )}
    </>
  )
}

function renderBookingForm(
  authenticated = true,
) {
  const user = userEvent.setup()

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        refetchOnWindowFocus: false,
      },

      mutations: {
        retry: false,
      },
    },
  })

  const auth = createAuthContext({
    user: authenticated ? requester : null,
  })

  render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={auth}>
        <MemoryRouter
          initialEntries={['/requests/new']}
        >
          <Routes>
            <Route
              path="/requests/new"
              element={<CreateRequestForm />}
            />

            <Route
              path="/requests"
              element={<h1>My Requests</h1>}
            />

            <Route
              path="/requests/:id"
              element={<RequestDestination />}
            />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  )

  return {
    user,
    queryClient,
  }
}

type BookingForm = ReturnType<
  typeof renderBookingForm
>

function regionSelect() {
  return screen.getByRole('combobox', {
    name: /^region/i,
  })
}

function siteSelect() {
  return screen.getByRole('combobox', {
    name: /^site/i,
  })
}

function buildingSelect() {
  return screen.getByRole('combobox', {
    name: /^building/i,
  })
}

function submitButton() {
  return screen.getByRole('button', {
    name: 'Submit request',
  })
}

function termsCheckbox() {
  return screen.getByRole('checkbox', {
    name: /I accept the terms and conditions/i,
  })
}

async function selectLocation(
  form: BookingForm,
) {
  await screen.findByRole('option', {
    name: 'Staffordshire',
  })

  await form.user.selectOptions(
    regionSelect(),
    '1',
  )

  await screen.findByRole('option', {
    name: 'Stafford Community Health Hub',
  })

  await form.user.selectOptions(
    siteSelect(),
    '11',
  )

  await screen.findByRole('option', {
    name: 'Alder House',
  })

  await form.user.selectOptions(
    buildingSelect(),
    '111',
  )
}

async function completeBookingForm(
  form: BookingForm,
  acceptTerms = true,
) {
  await form.user.type(
    screen.getByLabelText(/^cost code/i),
    'CC-001',
  )

  await form.user.type(
    screen.getByLabelText(/^budget holder name/i),
    'Test Budget Holder',
  )

  await form.user.type(
    screen.getByLabelText(/^budget holder email/i),
    'budget@example.test',
  )

  await selectLocation(form)

  fireEvent.change(
    screen.getByLabelText(/^start date and time/i),
    {
      target: {
        value: bookingStart,
      },
    },
  )

  fireEvent.change(
    screen.getByLabelText(/^end date and time/i),
    {
      target: {
        value: bookingEnd,
      },
    },
  )

  const sinkGroup = screen.getByRole('group', {
    name: /is a sink required/i,
  })

  await form.user.click(
    within(sinkGroup).getByRole('radio', {
      name: 'Yes',
    }),
  )

  const couchGroup = screen.getByRole('group', {
    name: /is a clinical couch required/i,
  })

  await form.user.click(
    within(couchGroup).getByRole('radio', {
      name: 'No',
    }),
  )

  await form.user.type(
    screen.getByLabelText(
      /additional requirements/i,
    ),
    'Accessible entrance',
  )

  if (acceptTerms) {
    await form.user.click(termsCheckbox())
  }
}

beforeEach(() => {
  vi.resetAllMocks()

  vi.mocked(getRegions).mockResolvedValue(
    testRegions,
  )

  vi.mocked(getSites).mockImplementation(
    async (regionId) =>
      testSites[regionId] ?? [],
  )

  vi.mocked(getBuildings).mockImplementation(
    async (siteId) =>
      testBuildings[siteId] ?? [],
  )

  vi.mocked(createSpaceRequest).mockResolvedValue(
    createdRequest,
  )
})

describe('CreateRequestForm', () => {
  describe('initial rendering', () => {
    it('displays the authenticated requester information', () => {
      renderBookingForm()

      expect(
        screen.getByLabelText('Full name'),
      ).toHaveValue(requester.fullName)

      expect(
        screen.getByLabelText('Email address'),
      ).toHaveValue(requester.email)
    })

    it('makes requester information read-only', () => {
      renderBookingForm()

      expect(
        screen.getByLabelText('Full name'),
      ).toHaveAttribute('readonly')

      expect(
        screen.getByLabelText('Email address'),
      ).toHaveAttribute('readonly')
    })

    it('does not render the form without an authenticated user', () => {
      renderBookingForm(false)

      expect(
        screen.queryByRole('button', {
          name: 'Submit request',
        }),
      ).not.toBeInTheDocument()

      expect(getRegions).not.toHaveBeenCalled()
    })

    it('renders all budget fields', () => {
      renderBookingForm()

      expect(
        screen.getByLabelText(/^cost code/i),
      ).toBeInTheDocument()

      expect(
        screen.getByLabelText(
          /^budget holder name/i,
        ),
      ).toBeInTheDocument()

      expect(
        screen.getByLabelText(
          /^budget holder email/i,
        ),
      ).toBeInTheDocument()
    })

    it('does not accept terms by default', () => {
      renderBookingForm()

      expect(termsCheckbox()).not.toBeChecked()
    })

    it('allows cancellation back to My Requests', async () => {
      const form = renderBookingForm()

      await form.user.click(
        screen.getByRole('link', {
          name: 'Cancel',
        }),
      )

      expect(
        await screen.findByRole('heading', {
          name: 'My Requests',
        }),
      ).toBeInTheDocument()
    })
  })

  describe('dependent location selection', () => {
    it('loads the available regions', async () => {
      renderBookingForm()

      expect(
        await screen.findByRole('option', {
          name: 'Staffordshire',
        }),
      ).toBeInTheDocument()

      expect(
        screen.getByRole('option', {
          name: 'Shropshire',
        }),
      ).toBeInTheDocument()

      expect(getRegions).toHaveBeenCalled()
    })

    it('disables dependent fields before selecting a region', async () => {
      renderBookingForm()

      await screen.findByRole('option', {
        name: 'Staffordshire',
      })

      expect(siteSelect()).toBeDisabled()

      expect(buildingSelect()).toBeDisabled()

      expect(getSites).not.toHaveBeenCalled()

      expect(getBuildings).not.toHaveBeenCalled()
    })

    it('loads only sites belonging to the selected region', async () => {
      const form = renderBookingForm()

      await screen.findByRole('option', {
        name: 'Staffordshire',
      })

      await form.user.selectOptions(
        regionSelect(),
        '1',
      )

      expect(
        await screen.findByRole('option', {
          name: 'Stafford Community Health Hub',
        }),
      ).toBeInTheDocument()

      expect(
        screen.queryByRole('option', {
          name: 'Shrewsbury Integrated Care Centre',
        }),
      ).not.toBeInTheDocument()

      expect(getSites).toHaveBeenCalledWith(
        1,
        expect.anything(),
      )
    })

    it('loads buildings belonging to the selected site', async () => {
      const form = renderBookingForm()

      await selectLocation(form)

      expect(
        screen.getByRole('option', {
          name: 'Alder House',
        }),
      ).toBeInTheDocument()

      expect(
        screen.getByRole('option', {
          name: 'Birch House',
        }),
      ).toBeInTheDocument()

      expect(
        screen.queryByRole('option', {
          name: 'Cedar House',
        }),
      ).not.toBeInTheDocument()

      expect(getBuildings).toHaveBeenCalledWith(
        11,
        expect.anything(),
      )
    })

    it('resets the site and building when the region changes', async () => {
      const form = renderBookingForm()

      await selectLocation(form)

      await form.user.selectOptions(
        regionSelect(),
        '2',
      )

      await screen.findByRole('option', {
        name: 'Shrewsbury Integrated Care Centre',
      })

      expect(siteSelect()).toHaveValue('')

      expect(buildingSelect()).toHaveValue('')

      expect(buildingSelect()).toBeDisabled()

      expect(
        screen.queryByRole('option', {
          name: 'Alder House',
        }),
      ).not.toBeInTheDocument()
    })

    it('resets the building when the site changes', async () => {
      const form = renderBookingForm()

      await selectLocation(form)

      await form.user.selectOptions(
        siteSelect(),
        '12',
      )

      await screen.findByRole('option', {
        name: 'Cedar House',
      })

      expect(buildingSelect()).toHaveValue('')

      expect(
        screen.queryByRole('option', {
          name: 'Alder House',
        }),
      ).not.toBeInTheDocument()
    })

    it('displays a location loading error and supports retry', async () => {
      vi.mocked(getRegions)
        .mockRejectedValueOnce(
          new Error('Network failure'),
        )
        .mockResolvedValueOnce(testRegions)

      const form = renderBookingForm()

      expect(
        await screen.findByText(
          'Unable to load region options.',
        ),
      ).toBeInTheDocument()

      expect(regionSelect()).toBeDisabled()

      await form.user.click(
        screen.getByRole('button', {
          name: 'Retry',
        }),
      )

      expect(
        await screen.findByRole('option', {
          name: 'Staffordshire',
        }),
      ).toBeInTheDocument()

      expect(regionSelect()).toBeEnabled()

      expect(getRegions).toHaveBeenCalledTimes(2)
    })
  })

  describe('form interactions and validation', () => {
    it('prevents an empty booking submission', async () => {
      const form = renderBookingForm()

      await form.user.click(submitButton())

      await waitFor(() => {
        expect(
          screen.getByLabelText(/^cost code/i),
        ).toHaveAttribute(
          'aria-invalid',
          'true',
        )
      })

      expect(
        createSpaceRequest,
      ).not.toHaveBeenCalled()
    })

    it('requires acceptance of the terms', async () => {
      const form = renderBookingForm()

      await completeBookingForm(form, false)

      await form.user.click(submitButton())

      await waitFor(() => {
        expect(termsCheckbox()).toHaveAttribute(
          'aria-invalid',
          'true',
        )
      })

      expect(
        createSpaceRequest,
      ).not.toHaveBeenCalled()
    })

    it('updates the minimum end date when the start date changes', () => {
      renderBookingForm()

      fireEvent.change(
        screen.getByLabelText(
          /^start date and time/i,
        ),
        {
          target: {
            value: bookingStart,
          },
        },
      )

      expect(
        screen.getByLabelText(
          /^end date and time/i,
        ),
      ).toHaveAttribute(
        'min',
        bookingStart,
      )
    })

    it('updates the additional requirements character counter', async () => {
      const form = renderBookingForm()

      expect(
        screen.getByText('0/2000 characters'),
      ).toBeInTheDocument()

      await form.user.type(
        screen.getByLabelText(
          /additional requirements/i,
        ),
        'Test',
      )

      expect(
        screen.getByText('4/2000 characters'),
      ).toBeInTheDocument()
    })
  })

  describe('successful submission', () => {
    it('submits the correct API payload', async () => {
      const form = renderBookingForm()

      await completeBookingForm(form)

      await form.user.click(submitButton())

      await screen.findByRole('heading', {
        name: 'Request details',
      })

      expect(
        createSpaceRequest,
      ).toHaveBeenCalledTimes(1)

      expect(
        vi.mocked(createSpaceRequest).mock.calls[0]?.[0],
      ).toEqual({
        costCode: 'CC-001',

        budgetHolderName: 'Test Budget Holder',

        budgetHolderEmail: 'budget@example.test',

        regionId: 1,
        siteId: 11,
        buildingId: 111,

        startDateTime: '2099-07-15T09:00:00Z',
        endDateTime: '2099-07-15T11:00:00Z',

        requiresSink: true,
        requiresClinicalCouch: false,

        additionalRequirements: 'Accessible entrance',

        termsAccepted: true,
      })
    })

    it('navigates to the newly created request', async () => {
      const form = renderBookingForm()

      await completeBookingForm(form)

      await form.user.click(submitButton())

      expect(
        await screen.findByText('/requests/501'),
      ).toBeInTheDocument()

      expect(
        screen.getByText(
          'Request created successfully',
        ),
      ).toBeInTheDocument()
    })

    it('stores the new request in the detail query cache', async () => {
      const form = renderBookingForm()

      const detailKey = requestQueryKeys.detail(
        requester.id,
        createdRequest.id,
      )

      // Keep the inactive query available for inspection.
      form.queryClient.setQueryDefaults(
        detailKey,
        {
          gcTime: Infinity,
        },
      )

      await completeBookingForm(form)

      await form.user.click(submitButton())

      await screen.findByRole('heading', {
        name: 'Request details',
      })

      expect(
        form.queryClient.getQueryData(detailKey),
      ).toEqual(createdRequest)

      form.queryClient.clear()
    })

    it('invalidates the requester booking list', async () => {
      const form = renderBookingForm()

      const invalidateQueries = vi.spyOn(
        form.queryClient,
        'invalidateQueries',
      )

      await completeBookingForm(form)

      await form.user.click(submitButton())

      await screen.findByRole('heading', {
        name: 'Request details',
      })

      expect(
        invalidateQueries,
      ).toHaveBeenCalledWith({
        queryKey: requestQueryKeys.myRequests(
          requester.id,
        ),
      })
    })
  })

  describe('submission failures', () => {
    it('displays backend validation errors on the correct field', async () => {
      vi.mocked(
        createSpaceRequest,
      ).mockRejectedValueOnce(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            CostCode: ['Invalid cost code.'],
          },
        ),
      )

      const form = renderBookingForm()

      await completeBookingForm(form)

      await form.user.click(submitButton())

      expect(
        await screen.findByText(
          'Invalid cost code.',
        ),
      ).toBeInTheDocument()

      expect(
        screen.getByText(
          'Please correct the highlighted fields and try again.',
        ),
      ).toBeInTheDocument()

      expect(
        screen.getByLabelText(/^cost code/i),
      ).toHaveAttribute(
        'aria-invalid',
        'true',
      )
    })

    it.each([
      [
        401,
        'Your session has expired. Please sign in again.',
      ],
      [
        403,
        'You do not have permission to create a request.',
      ],
      [
        500,
        'The service encountered an error. Check My Requests before trying again.',
      ],
    ])(
      'displays appropriate feedback for HTTP %s',
      async (status, message) => {
        vi.mocked(
          createSpaceRequest,
        ).mockRejectedValueOnce(
          new ApiError(status, 'Request failed'),
        )

        const form = renderBookingForm()

        await completeBookingForm(form)

        await form.user.click(submitButton())

        expect(
          await screen.findByText(message),
        ).toBeInTheDocument()

        expect(
          screen.queryByRole('heading', {
            name: 'Request details',
          }),
        ).not.toBeInTheDocument()
      },
    )

    it('warns about uncertain submission outcomes after network failures', async () => {
      vi.mocked(
        createSpaceRequest,
      ).mockRejectedValueOnce(
        new TypeError('Failed to fetch'),
      )

      const form = renderBookingForm()

      await completeBookingForm(form)

      await form.user.click(submitButton())

      expect(
        await screen.findByText(
          'Unable to confirm submission. Check your connection and My Requests before trying again.',
        ),
      ).toBeInTheDocument()

      expect(
        createSpaceRequest,
      ).toHaveBeenCalledTimes(1)
    })

    it('allows a corrected request to be submitted after a validation failure', async () => {
      vi.mocked(
        createSpaceRequest,
      ).mockRejectedValueOnce(
        new ApiError(
          400,
          'Validation failed',
          undefined,
          {
            CostCode: ['Invalid cost code.'],
          },
        ),
      )

      const form = renderBookingForm()

      await completeBookingForm(form)

      await form.user.click(submitButton())

      await screen.findByText(
        'Invalid cost code.',
      )

      await waitFor(() => {
        expect(submitButton()).toBeEnabled()
      })

      const costCode = screen.getByLabelText(
        /^cost code/i,
      )

      await form.user.clear(costCode)

      await form.user.type(
        costCode,
        'CC-002',
      )

      await form.user.click(submitButton())

      expect(
        await screen.findByRole('heading', {
          name: 'Request details',
        }),
      ).toBeInTheDocument()

      expect(
        createSpaceRequest,
      ).toHaveBeenCalledTimes(2)

      expect(
        vi.mocked(createSpaceRequest).mock.calls[1]?.[0],
      ).toMatchObject({
        costCode: 'CC-002',
      })
    })
  })

  describe('pending submission', () => {
    it('disables editable fields while submitting', async () => {
      let resolveRequest!: (
        request: SpaceRequestDetails,
      ) => void

      const pendingRequest =
        new Promise<SpaceRequestDetails>(
          (resolve) => {
            resolveRequest = resolve
          },
        )

      vi.mocked(
        createSpaceRequest,
      ).mockReturnValueOnce(pendingRequest)

      const form = renderBookingForm()

      await completeBookingForm(form)

      await form.user.click(submitButton())

      try {
        expect(
          await screen.findByRole('button', {
            name: 'Submitting request...',
          }),
        ).toBeDisabled()

        expect(
          screen.getByLabelText(/^cost code/i),
        ).toBeDisabled()

        expect(regionSelect()).toBeDisabled()

        expect(siteSelect()).toBeDisabled()

        expect(buildingSelect()).toBeDisabled()

        expect(termsCheckbox()).toBeDisabled()

        expect(
          screen.queryByRole('link', {
            name: 'Cancel',
          }),
        ).not.toBeInTheDocument()
      } finally {
        await act(async () => {
          resolveRequest(createdRequest)
        })
      }

      expect(
        await screen.findByRole('heading', {
          name: 'Request details',
        }),
      ).toBeInTheDocument()
    })

    it('prevents repeated button submissions while a request is pending', async () => {
      let resolveRequest!: (
        request: SpaceRequestDetails,
      ) => void

      const pendingRequest =
        new Promise<SpaceRequestDetails>(
          (resolve) => {
            resolveRequest = resolve
          },
        )

      vi.mocked(
        createSpaceRequest,
      ).mockReturnValueOnce(pendingRequest)

      const form = renderBookingForm()

      await completeBookingForm(form)

      await form.user.click(submitButton())

      try {
        const pendingButton =
          await screen.findByRole('button', {
            name: 'Submitting request...',
          })

        await form.user.click(pendingButton)

        await form.user.click(pendingButton)

        expect(
          createSpaceRequest,
        ).toHaveBeenCalledTimes(1)
      } finally {
        await act(async () => {
          resolveRequest(createdRequest)
        })
      }
    })
  })
})
