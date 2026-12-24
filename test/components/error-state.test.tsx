import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { ErrorState } from '@/components/error-state'
import { LocaleProvider } from '@/i18n/LocaleProvider'

it('announces the error', () => {
  render(
    <LocaleProvider>
      <ErrorState message="Couldn’t load the orders." />
    </LocaleProvider>,
  )
  expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t load the orders.')
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

it('moves the focus to the region around it on retry, because the button goes away', async () => {
  const onRetry = vi.fn()
  render(
    <LocaleProvider>
      <main tabIndex={-1}>
        <section tabIndex={-1} aria-label="Orders">
          <ErrorState message="Couldn’t load the orders." onRetry={onRetry} />
        </section>
      </main>
    </LocaleProvider>,
  )

  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

  expect(onRetry).toHaveBeenCalledOnce()
  expect(screen.getByRole('region', { name: 'Orders' })).toHaveFocus()
})
