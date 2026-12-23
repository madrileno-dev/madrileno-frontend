import preview from '../../../.storybook/preview'
import { Separator } from '@/components/ui/separator'

/** A line between groups of content. For space alone use gap classes. */
const meta = preview.meta({ component: Separator })

export const Horizontal = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-2">
      Shipping
      <Separator {...args} />
      Billing
    </div>
  ),
})

export const Vertical = meta.story({
  args: { orientation: 'vertical' },
  render: (args) => (
    <div className="flex h-5 gap-2">
      Shipping
      <Separator {...args} />
      Billing
    </div>
  ),
})
