import preview from '../../.storybook/preview'
import { LoadingState } from '@/components/loading-state'

/** Data that is loading for the first time. */
const meta = preview.meta({ component: LoadingState, args: { children: 'Loading orders…' } })

export const Default = meta.story()
