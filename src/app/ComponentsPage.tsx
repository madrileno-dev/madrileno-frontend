import { PlusIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { useHydrated } from '@/api/hydration'
import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { LoadingState } from '@/components/loading-state'
import { PageHeader } from '@/components/page-header'
import { StaleNotice } from '@/components/stale-notice'
import { TextLink } from '@/components/text-link'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

function Example({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section aria-label={name} className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{name}</h2>
      {children}
    </section>
  )
}

function DeleteOrder() {
  const [open, setOpen] = useState(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="destructive" className="self-start" />}>
        Delete order
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this order?</AlertDialogTitle>
          <AlertDialogDescription>You can’t undo this.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              setOpen(false)
              toast.success('Order deleted.')
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default function ComponentsPage() {
  // Nothing on the server: a test that sees the page can use it right away.
  if (!useHydrated()) return null
  return (
    <div className="flex flex-col gap-10">
      <title>Components</title>
      <PageHeader
        title="Components"
        description="The shared components of this app. This page exists only in development."
        action={<Badge variant="secondary">Development</Badge>}
      />
      <Example name="Button">
        <div className="flex flex-wrap gap-3">
          <Button>Save</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button size="icon" aria-label="Add">
            <PlusIcon />
          </Button>
          <Button disabled>Disabled</Button>
          <Button disabled focusableWhenDisabled>
            Saving…
          </Button>
        </div>
      </Example>
      <Example name="TextLink">
        <p>
          The order was archived. Go back to <TextLink to="/">all orders</TextLink>.
        </p>
      </Example>
      <Example name="Badge">
        <div className="flex flex-wrap gap-3">
          <Badge>Open</Badge>
          <Badge variant="secondary">Closed</Badge>
          <Badge variant="destructive">Overdue</Badge>
          <Badge variant="outline">Draft</Badge>
        </div>
      </Example>
      <Example name="Card">
        <Card>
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
      </Example>
      <Example name="LoadingState">
        <LoadingState>Loading orders…</LoadingState>
      </Example>
      <Example name="EmptyState">
        <EmptyState title="No orders yet" body="Your first order will show up here." />
      </Example>
      <Example name="ErrorState">
        <ErrorState
          message="Couldn’t load the orders."
          onRetry={() => toast.error('Still couldn’t load them.')}
        />
      </Example>
      <Example name="StaleNotice">
        <StaleNotice>Couldn’t refresh the orders, so what you see may be out of date.</StaleNotice>
      </Example>
      <Example name="Field">
        <Field>
          <FieldLabel htmlFor="nickname">Nickname</FieldLabel>
          <Input id="nickname" />
          <FieldDescription>Shown next to your comments.</FieldDescription>
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" defaultValue="ann" aria-invalid />
          <FieldError>Enter a valid email address</FieldError>
        </Field>
      </Example>
      <Example name="Label and Input outside a form">
        <Label htmlFor="city">City</Label>
        <Input id="city" placeholder="Madrid" />
      </Example>
      <Example name="DropdownMenu">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" className="self-start" />}>
            Actions
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Example>
      <Example name="AlertDialog">
        <DeleteOrder />
      </Example>
      <Example name="Toaster">
        <Button className="self-start" onClick={() => toast.success('Changes saved.')}>
          Save changes
        </Button>
      </Example>
      <Example name="Separator">
        <div className="flex flex-col gap-2">
          Shipping
          <Separator />
          Billing
        </div>
        <div className="flex h-5 gap-2">
          Shipping
          <Separator orientation="vertical" />
          Billing
        </div>
      </Example>
    </div>
  )
}
