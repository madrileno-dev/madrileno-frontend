import preview from '../../../.storybook/preview'
import { Input } from '@/components/ui/input'

/** A text control. Use it inside Field, which gives it a label and an error. */
const meta = preview.meta({ component: Input, args: { 'aria-label': 'City' } })

export const Default = meta.story({ args: { placeholder: 'Madrid' } })
export const Disabled = meta.story({ args: { disabled: true, defaultValue: 'Madrid' } })
export const Invalid = meta.story({ args: { 'aria-invalid': true, defaultValue: '123' } })
