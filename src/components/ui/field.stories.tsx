import preview from '../../../.storybook/preview'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

/**
 * Label, control and error of a form input. FieldError alone: an error of the
 * whole form. Every input goes in a Field.
 */
const meta = preview.meta({
  component: Field,
  subcomponents: { FieldLabel, FieldDescription, FieldError },
})

export const Default = meta.story({
  render: (args) => (
    <Field {...args}>
      <FieldLabel htmlFor="name">Name</FieldLabel>
      <Input id="name" />
    </Field>
  ),
})

export const WithDescription = meta.story({
  render: (args) => (
    <Field {...args}>
      <FieldLabel htmlFor="nickname">Nickname</FieldLabel>
      <Input id="nickname" />
      <FieldDescription>Shown next to your comments.</FieldDescription>
    </Field>
  ),
})

export const Invalid = meta.story({
  render: (args) => (
    <Field {...args} data-invalid>
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input id="email" type="email" defaultValue="ann" aria-invalid />
      <FieldError>Enter a valid email address</FieldError>
    </Field>
  ),
})
