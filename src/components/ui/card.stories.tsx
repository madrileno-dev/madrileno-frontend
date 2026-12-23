import preview from '../../../.storybook/preview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

/** One item of a collection, or one topic on a page. Not a wrapper for a whole page. */
const meta = preview.meta({
  component: Card,
  subcomponents: {
    CardHeader,
    CardTitle,
    CardDescription,
    CardAction,
    CardContent,
    CardFooter,
  },
})

export const Default = meta.story({
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Order 1042</CardTitle>
        <CardDescription>Placed on June 1</CardDescription>
        <CardAction>
          <Badge>Open</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>Two items, €48.00</CardContent>
      <CardFooter>
        <Button variant="outline" size="sm">
          Cancel order
        </Button>
      </CardFooter>
    </Card>
  ),
})
