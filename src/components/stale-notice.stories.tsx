import preview from '../../.storybook/preview'
import { StaleNotice } from '@/components/stale-notice'

/** A failed refresh while older data stays on screen. */
const meta = preview.meta({
  component: StaleNotice,
  args: { children: 'Couldn’t refresh the orders, so what you see may be out of date.' },
})

export const Default = meta.story()
