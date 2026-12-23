import { PlusIcon } from 'lucide-react'
import preview from '../../../.storybook/preview'
import { Button } from '@/components/ui/button'

/**
 * Starts an action. To go to another page use TextLink, or a router Link with
 * buttonVariants when it must look like a button.
 */
const meta = preview.meta({ component: Button, args: { children: 'Save' } })

export const Default = meta.story()
export const Outline = meta.story({ args: { variant: 'outline' } })
export const Secondary = meta.story({ args: { variant: 'secondary' } })
export const Ghost = meta.story({ args: { variant: 'ghost' } })
export const Destructive = meta.story({
  args: { variant: 'destructive', children: 'Delete' },
  parameters: { a11y: { test: 'todo' } },
})
export const Link = meta.story({ args: { variant: 'link' } })
export const Icon = meta.story({
  args: { size: 'icon', 'aria-label': 'Add', children: <PlusIcon /> },
})
export const Disabled = meta.story({ args: { disabled: true } })
