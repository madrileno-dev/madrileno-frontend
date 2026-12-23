import preview from '../../.storybook/preview'
import { TextLink } from '@/components/text-link'

/** A link to another page of the app. For an action use Button with the link variant. */
const meta = preview.meta({ component: TextLink, args: { to: '/', children: 'All orders' } })

export const Default = meta.story()
export const InText = meta.story({
  render: (args) => (
    <p>
      The order was archived. Go back to <TextLink {...args} /> to see the others.
    </p>
  ),
})
