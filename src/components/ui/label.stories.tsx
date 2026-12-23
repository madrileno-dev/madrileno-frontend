import preview from '../../../.storybook/preview'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

/** The text of a form control. Inside Field use FieldLabel. */
const meta = preview.meta({ component: Label })

export const Default = meta.story({
  args: { htmlFor: 'city', children: 'City' },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Label {...args} />
      <Input id="city" />
    </div>
  ),
})
