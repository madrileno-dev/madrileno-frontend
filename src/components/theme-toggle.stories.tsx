import preview from '../../.storybook/preview'
import { ThemeToggle } from '@/components/theme-toggle'

/** The light, dark and system switch. Already in the header. */
const meta = preview.meta({ component: ThemeToggle })

export const Default = meta.story()
