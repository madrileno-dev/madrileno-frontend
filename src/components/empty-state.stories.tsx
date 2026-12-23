import preview from '../../.storybook/preview'
import { EmptyState } from '@/components/empty-state'

/**
 * A list or page that loaded and has nothing to show. When loading failed use
 * ErrorState.
 */
const meta = preview.meta({ component: EmptyState, args: { title: 'No orders yet' } })

export const TitleOnly = meta.story()
export const WithBody = meta.story({ args: { body: 'Your first order will show up here.' } })
