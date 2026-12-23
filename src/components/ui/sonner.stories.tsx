import { toast } from 'sonner'
import { expect, screen } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'

/**
 * The result of an action, through toast from sonner. Toaster is already mounted
 * in App. When data failed to load use ErrorState.
 */
const meta = preview.meta({ component: Toaster })

export const Success = meta.story({
  render: (args) => (
    <>
      <Button onClick={() => toast.success('Changes saved.')}>Save</Button>
      <Toaster {...args} />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    await expect(await screen.findByText('Changes saved.')).toBeInTheDocument()
  },
})
