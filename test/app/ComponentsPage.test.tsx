import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { renderApp } from '../renderApp'

const components = Object.keys(import.meta.glob('/src/components/**/*.tsx'))
const page = Object.values(
  import.meta.glob<string>('/src/app/{App,Layout,ComponentsPage}.tsx', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
).join('')

it('shows every shared component, on the page or in the layout around it', () => {
  const missing = components.filter(
    (file) => !page.includes(`'${file.replace('/src/', '@/').replace('.tsx', '')}'`),
  )
  expect(components.length).toBeGreaterThan(0)
  expect(missing).toEqual([])
})

it('is at /dev/components', async () => {
  renderApp('/dev/components')
  expect(await screen.findByRole('heading', { level: 1, name: 'Components' })).toBeInTheDocument()
})
