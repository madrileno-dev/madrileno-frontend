import preview from '../../../.storybook/preview'
import { Badge } from '@/components/ui/badge'

/** A short status or category. Not clickable; use Button for actions. */
const meta = preview.meta({ component: Badge, args: { children: 'Open' } })

export const Default = meta.story()
export const Secondary = meta.story({ args: { variant: 'secondary', children: 'Closed' } })
export const Destructive = meta.story({
  args: { variant: 'destructive', children: 'Overdue' },
  parameters: { a11y: { test: 'todo' } },
})
export const Outline = meta.story({ args: { variant: 'outline', children: 'Draft' } })
