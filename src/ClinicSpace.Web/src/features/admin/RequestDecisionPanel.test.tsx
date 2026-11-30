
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

import { AuthContext } from '../auth/auth-context'

import {
  createAuthContext,
  createAuthUser,
} from '../../test/auth-fixtures'

import {
  createDecisionRequest,
  createDecisionResponse,
} from '../../test/decision-fixtures'

import type {
  SpaceRequestDetails,
} from '../../types/request'

import type {
  RequestDecision,
  ProcessDecisionResponse,
} from '../../types/admin'

import { ApiError } from '../../lib/api-error'

import {
  processRequestDecision,
} from './admin-api'

import { adminQueryKeys } from './admin-query-keys'

import {
  RequestDecisionPanel,
} from './RequestDecisionPanel'

vi.mock('./admin-api', () => ({
  processRequestDecision: vi.fn(),
}))

const administrator = createAuthUser(['Admin'])

interface RenderOptions {
  request?: SpaceRequestDetails
  disabled?: boolean
  onRefresh?: () => Promise<void>
}

function renderDecisionPanel(
  options: RenderOptions = {},
) {
  const user = userEvent.setup()

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  })

  const auth = createAuthContext({
    user: administrator,
  })

  const request =
    options.request ?? createDecisionRequest()

  const onRefresh =
    options.onRefresh ??
    vi.fn().mockResolvedValue(undefined)

  function createPanel(
    currentRequest: SpaceRequestDetails,
    disabled = false,
  ) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={auth}>
          <RequestDecisionPanel
            request={currentRequest}
            disabled={disabled}
            onRefresh={onRefresh}
          />
        </AuthContext.Provider>
      </QueryClientProvider>
    )
  }

  const view = render(
    createPanel(request, options.disabled),
  )

  return {
    user,
    queryClient,
    request,
    onRefresh,

    rerenderPanel(
      currentRequest: SpaceRequestDetails,
      disabled = false,
    ) {
      view.rerender(
        createPanel(currentRequest, disabled),
      )
    },
  }
}

type DecisionPanel = ReturnType<
  typeof renderDecisionPanel
>

function acceptButton() {
  return screen.getByRole('button', {
    name: 'Accept request',
  })
}

function rejectButton() {
  return screen.getByRole('button', {
    name: 'Reject request',
  })
}

async function openDecision(
  panel: DecisionPanel,
  decision: RequestDecision = 'Accepted',
) {
  await panel.user.click(
    decision === 'Accepted'
      ? acceptButton()
      : rejectButton(),
  )

  return screen.findByRole('dialog')
}

async function confirmDecision(
  panel: DecisionPanel,
  decision: RequestDecision = 'Accepted',
) {
  const dialog = await openDecision(
    panel,
    decision,
  )

  await panel.user.click(
    within(dialog).getByRole('button', {
      name:
        decision === 'Accepted'
          ? 'Confirm acceptance'
          : 'Confirm rejection',
    }),
  )
}

beforeEach(() => {
  vi.resetAllMocks()

  Object.defineProperty(
    HTMLDialogElement.prototype,
    'showModal',
    {
      configurable: true,
      writable: true,
      value: function (this: HTMLDialogElement) {
        this.setAttribute('open', '')
      },
    },
  )

  Object.defineProperty(
    HTMLDialogElement.prototype,
    'close',
    {
      configurable: true,
      writable: true,
      value: function (this: HTMLDialogElement) {
        this.removeAttribute('open')
      },
    },
  )

  vi.mocked(
    processRequestDecision,
  ).mockResolvedValue(
    createDecisionResponse(),
  )
})

describe('RequestDecisionPanel', () => {
  describe('decision availability', () => {
    it('displays both decision controls for submitted requests', () => {
      renderDecisionPanel()

      expect(acceptButton()).toBeEnabled()

      expect(rejectButton()).toBeEnabled()
    })

    it.each([
      'Accepted',
      'Rejected',
    ] as const)(
      'hides decision controls for %s requests',
      (status) => {
        renderDecisionPanel({
          request: createDecisionRequest({
            status,
          }),
        })

        expect(
          screen.queryByRole('button', {
            name: 'Accept request',
          }),
        ).not.toBeInTheDocument()

        expect(
          screen.queryByRole('button', {
            name: 'Reject request',
          }),
        ).not.toBeInTheDocument()
      },
    )

    it('disables decisions when booking information cannot be verified', () => {
      renderDecisionPanel({
        disabled: true,
      })

      expect(acceptButton()).toBeDisabled()

      expect(rejectButton()).toBeDisabled()
    })
  })

  describe('confirmation dialog', () => {
    it('opens the acceptance confirmation dialog', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(panel)

      expect(dialog).toHaveAccessibleName(
        'Accept request #501?',
      )

      expect(
        within(dialog).getByRole('button', {
          name: 'Confirm acceptance',
        }),
      ).toBeEnabled()

      expect(
        processRequestDecision,
      ).not.toHaveBeenCalled()
    })

    it('opens the rejection confirmation dialog', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(
        panel,
        'Rejected',
      )

      expect(dialog).toHaveAccessibleName(
        'Reject request #501?',
      )

      expect(
        within(dialog).getByRole('button', {
          name: 'Confirm rejection',
        }),
      ).toBeEnabled()
    })

    it('focuses the safer cancel action initially', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(panel)

      expect(
        within(dialog).getByRole('button', {
          name: 'Cancel',
        }),
      ).toHaveFocus()
    })

    it('warns that the decision cannot be reversed', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(panel)

      expect(
        within(dialog).getByText(
          'This decision cannot be reversed.',
        ),
      ).toBeInTheDocument()
    })

    it('cancels a decision without calling the API', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(panel)

      await panel.user.click(
        within(dialog).getByRole('button', {
          name: 'Cancel',
        }),
      )

      expect(
        screen.queryByRole('dialog'),
      ).not.toBeInTheDocument()

      expect(
        processRequestDecision,
      ).not.toHaveBeenCalled()

      expect(acceptButton()).toBeEnabled()

      expect(rejectButton()).toBeEnabled()
    })

    it('handles the native dialog cancel event', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(panel)

      fireEvent(
        dialog,
        new Event('cancel', {
          cancelable: true,
          bubbles: false,
        }),
      )

      expect(
        screen.queryByRole('dialog'),
      ).not.toBeInTheDocument()

      expect(
        processRequestDecision,
      ).not.toHaveBeenCalled()
    })
  })

  describe('successful decisions', () => {
    it.each([
      'Accepted',
      'Rejected',
    ] as const)(
      'submits and confirms a %s decision',
      async (decision) => {
        vi.mocked(
          processRequestDecision,
        ).mockResolvedValueOnce(
          createDecisionResponse(decision),
        )

        const panel = renderDecisionPanel()

        await confirmDecision(panel, decision)

        expect(
          await screen.findByText(
            `Request successfully ${decision.toLowerCase()}`,
          ),
        ).toBeInTheDocument()

        expect(
          processRequestDecision,
        ).toHaveBeenCalledExactlyOnceWith(
          501,
          decision,
        )

        expect(
          screen.queryByRole('dialog'),
        ).not.toBeInTheDocument()
      },
    )

    it('confirms that a simulated notification was generated', async () => {
      const panel = renderDecisionPanel()

      await confirmDecision(panel)

      expect(
        await screen.findByText(
          /a simulated email notification has been generated/i,
        ),
      ).toBeInTheDocument()
    })

    it('warns when a decision is saved but notification generation fails', async () => {
      vi.mocked(
        processRequestDecision,
      ).mockResolvedValueOnce(
        createDecisionResponse('Accepted', {
          notificationGenerated: false,
        }),
      )

      const panel = renderDecisionPanel()

      await confirmDecision(panel)

      expect(
        await screen.findByRole('alert'),
      ).toHaveTextContent(
        'The decision has been saved, but the email notification could not be generated.',
      )

      expect(
        processRequestDecision,
      ).toHaveBeenCalledTimes(1)
    })

    it('updates the cached request status and audit information', async () => {
      const panel = renderDecisionPanel()

      const detailKey = adminQueryKeys.detail(
        administrator.id,
        panel.request.id,
      )

      panel.queryClient.setQueryData(
        detailKey,
        panel.request,
      )

      await confirmDecision(panel)

      await screen.findByText(
        'Request successfully accepted',
      )

      expect(
        panel.queryClient.getQueryData(detailKey),
      ).toMatchObject({
        status: 'Accepted',

        processedByName: 'Test Administrator',

        processedAt: '2027-01-02T10:00:00Z',

        updatedAt: '2027-01-02T10:00:00Z',
      })

      panel.queryClient.clear()
    })

    it('invalidates both the detail and list queries', async () => {
      const panel = renderDecisionPanel()

      const invalidateQueries = vi.spyOn(
        panel.queryClient,
        'invalidateQueries',
      )

      await confirmDecision(panel)

      await screen.findByText(
        'Request successfully accepted',
      )

      expect(
        invalidateQueries,
      ).toHaveBeenCalledWith({
        queryKey: adminQueryKeys.detail(
          administrator.id,
          501,
        ),
      })

      expect(
        invalidateQueries,
      ).toHaveBeenCalledWith({
        queryKey: adminQueryKeys.list(
          administrator.id,
        ),
      })
    })
  })

  describe('decision failures', () => {
    it.each([
      [409, 'Request already processed'],
      [401, 'Session expired'],
      [403, 'Permission denied'],
      [500, 'Unable to confirm decision'],
    ])(
      'handles HTTP %s and requires refresh',
      async (status, title) => {
        vi.mocked(
          processRequestDecision,
        ).mockRejectedValueOnce(
          new ApiError(status, 'Decision failed'),
        )

        const panel = renderDecisionPanel()

        await confirmDecision(panel)

        expect(
          await screen.findByRole('alert'),
        ).toHaveTextContent(title)

        expect(acceptButton()).toBeDisabled()

        expect(rejectButton()).toBeDisabled()

        expect(
          screen.getByRole('button', {
            name: 'Refresh request',
          }),
        ).toBeEnabled()

        expect(
          processRequestDecision,
        ).toHaveBeenCalledTimes(1)
      },
    )

    it('handles an uncertain outcome after a network failure', async () => {
      vi.mocked(
        processRequestDecision,
      ).mockRejectedValueOnce(
        new TypeError('Failed to fetch'),
      )

      const panel = renderDecisionPanel()

      await confirmDecision(panel)

      expect(
        await screen.findByRole('alert'),
      ).toHaveTextContent(
        'The outcome of your submission could not be confirmed.',
      )

      expect(acceptButton()).toBeDisabled()

      expect(rejectButton()).toBeDisabled()
    })

    it('invalidates both queries after a concurrency conflict', async () => {
      vi.mocked(
        processRequestDecision,
      ).mockRejectedValueOnce(
        new ApiError(409, 'Conflict'),
      )

      const panel = renderDecisionPanel()

      const invalidateQueries = vi.spyOn(
        panel.queryClient,
        'invalidateQueries',
      )

      await confirmDecision(panel)

      await screen.findByText(
        'Request already processed',
      )

      expect(
        invalidateQueries,
      ).toHaveBeenCalledWith({
        queryKey: adminQueryKeys.detail(
          administrator.id,
          501,
        ),
      })

      expect(
        invalidateQueries,
      ).toHaveBeenCalledWith({
        queryKey: adminQueryKeys.list(
          administrator.id,
        ),
      })
    })

    it('allows another decision after successful refresh of a submitted request', async () => {
      vi.mocked(
        processRequestDecision,
      ).mockRejectedValueOnce(
        new TypeError('Failed to fetch'),
      )

      const panel = renderDecisionPanel()

      await confirmDecision(panel)

      await screen.findByText(
        'Unable to confirm decision',
      )

      await panel.user.click(
        screen.getByRole('button', {
          name: 'Refresh request',
        }),
      )

      await waitFor(() => {
        expect(acceptButton()).toBeEnabled()

        expect(rejectButton()).toBeEnabled()
      })

      expect(
        panel.onRefresh,
      ).toHaveBeenCalledTimes(1)

      expect(
        screen.queryByRole('alert'),
      ).not.toBeInTheDocument()
    })

    it('keeps decisions disabled when refresh fails', async () => {
      vi.mocked(
        processRequestDecision,
      ).mockRejectedValueOnce(
        new ApiError(409, 'Conflict'),
      )

      const panel = renderDecisionPanel({
        onRefresh: vi.fn().mockRejectedValue(
          new Error('Refresh failed'),
        ),
      })

      await confirmDecision(panel)

      await screen.findByText(
        'Request already processed',
      )

      await panel.user.click(
        screen.getByRole('button', {
          name: 'Refresh request',
        }),
      )

      expect(
        await screen.findByText(
          'Unable to refresh request',
        ),
      ).toBeInTheDocument()

      expect(acceptButton()).toBeDisabled()

      expect(rejectButton()).toBeDisabled()

      expect(
        screen.getByRole('button', {
          name: 'Refresh request',
        }),
      ).toBeEnabled()
    })
  })

  describe('stale booking protection', () => {
    it('blocks confirmation when another administrator processes the request', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(panel)

      panel.rerenderPanel({
        ...panel.request,
        status: 'Rejected',
      })

      expect(
        within(dialog).getByText(
          'Confirmation unavailable',
        ),
      ).toBeInTheDocument()

      const confirmButton =
        within(dialog).getByRole('button', {
          name: 'Confirm acceptance',
        })

      expect(confirmButton).toBeDisabled()

      await panel.user.click(confirmButton)

      expect(
        processRequestDecision,
      ).not.toHaveBeenCalled()
    })

    it('blocks confirmation while booking information is being refreshed', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(panel)

      panel.rerenderPanel(
        panel.request,
        true,
      )

      expect(
        within(dialog).getByRole('button', {
          name: 'Confirm acceptance',
        }),
      ).toBeDisabled()

      expect(
        within(dialog).getByText(
          /current booking information cannot be verified/i,
        ),
      ).toBeInTheDocument()
    })

    it('restores confirmation when the submitted request is verified again', async () => {
      const panel = renderDecisionPanel()

      const dialog = await openDecision(panel)

      panel.rerenderPanel(
        panel.request,
        true,
      )

      expect(
        within(dialog).getByRole('button', {
          name: 'Confirm acceptance',
        }),
      ).toBeDisabled()

      panel.rerenderPanel(
        panel.request,
        false,
      )

      expect(
        within(dialog).getByRole('button', {
          name: 'Confirm acceptance',
        }),
      ).toBeEnabled()
    })
  })

  describe('pending decision protection', () => {
    it('prevents repeated confirmation and cancellation while processing', async () => {
      let resolveDecision!: (
        response: ProcessDecisionResponse,
      ) => void

      const pendingDecision =
        new Promise<ProcessDecisionResponse>(
          (resolve) => {
            resolveDecision = resolve
          },
        )

      vi.mocked(
        processRequestDecision,
      ).mockReturnValueOnce(pendingDecision)

      const panel = renderDecisionPanel()

      await confirmDecision(panel)

      try {
        const dialog =
          await screen.findByRole('dialog')

        const processingButton =
          await within(dialog).findByRole(
            'button',
            {
              name: 'Processing...',
            },
          )

        expect(
          processingButton,
        ).toBeDisabled()

        expect(
          within(dialog).getByRole('button', {
            name: 'Cancel',
          }),
        ).toBeDisabled()

        expect(
          within(dialog).getByRole('status'),
        ).toHaveTextContent(
          'Processing your decision. Please wait.',
        )

        await panel.user.click(
          processingButton,
        )

        await panel.user.click(
          processingButton,
        )

        fireEvent(
          dialog,
          new Event('cancel', {
            cancelable: true,
            bubbles: false,
          }),
        )

        expect(dialog).toHaveAttribute('open')

        expect(
          processRequestDecision,
        ).toHaveBeenCalledTimes(1)
      } finally {
        await act(async () => {
          resolveDecision(
            createDecisionResponse(),
          )
        })
      }

      expect(
        await screen.findByText(
          'Request successfully accepted',
        ),
      ).toBeInTheDocument()

      expect(
        screen.queryByRole('dialog'),
      ).not.toBeInTheDocument()
    })
  })
})
