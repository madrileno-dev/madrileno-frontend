import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { StaleNotice } from '@/components/stale-notice'

it('announces that the data may be out of date', () => {
  render(<StaleNotice>This may be out of date.</StaleNotice>)
  expect(screen.getByRole('status')).toHaveTextContent('This may be out of date.')
})
