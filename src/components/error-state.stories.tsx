import { fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ErrorState } from '@/components/error-state'

/**
 * Data that could not be loaded and nothing to show instead. When older data is
 * still on screen use StaleNotice.
 */
const meta = preview.meta({
  component: ErrorState,
  args: { message: 'Couldn’t load the orders.' },
})

export const Default = meta.story()
export const WithRetry = meta.story({ args: { onRetry: fn() } })
