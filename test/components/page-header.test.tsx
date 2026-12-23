import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { PageHeader } from '@/components/page-header'

it('shows the title as the page heading, with description and action', () => {
  render(<PageHeader title="Orders" description="Last 30 days" action={<button>New</button>} />)
  expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument()
  expect(screen.getByText('Last 30 days')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'New' })).toBeInTheDocument()
})
