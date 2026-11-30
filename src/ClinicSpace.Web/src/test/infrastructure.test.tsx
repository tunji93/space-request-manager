
import { useState } from 'react'

import {
  render,
  screen,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import {
  describe,
  expect,
  it,
} from 'vitest'

function TestCounter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p role="status">Count: {count}</p>

      <button
        type="button"
        onClick={() => setCount((current) => current + 1)}
      >
        Increment
      </button>
    </div>
  )
}

describe('Frontend testing infrastructure', () => {
  it('executes JavaScript assertions', () => {
    expect(2 + 2).toBe(4)
  })

  it('provides a browser-like DOM environment', () => {
    expect(document.body).toBeInTheDocument()
  })

  it('renders React components', () => {
    render(<TestCounter />)

    expect(
      screen.getByRole('status'),
    ).toHaveTextContent('Count: 0')

    expect(
      screen.getByRole('button', {
        name: 'Increment',
      }),
    ).toBeInTheDocument()
  })

  it('supports realistic user interactions', async () => {
    const user = userEvent.setup()

    render(<TestCounter />)

    await user.click(
      screen.getByRole('button', {
        name: 'Increment',
      }),
    )

    expect(
      screen.getByRole('status'),
    ).toHaveTextContent('Count: 1')
  })

  it('isolates component state between tests', () => {
    render(<TestCounter />)

    expect(
      screen.getByRole('status'),
    ).toHaveTextContent('Count: 0')

    expect(
      screen.getAllByRole('button', {
        name: 'Increment',
      }),
    ).toHaveLength(1)
  })
})
