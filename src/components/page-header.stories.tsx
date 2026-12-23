import preview from '../../.storybook/preview'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'

/** The title of every page, with an optional description and one action or status. */
const meta = preview.meta({ component: PageHeader, args: { title: 'Orders' } })

export const TitleOnly = meta.story()
export const WithDescription = meta.story({ args: { description: 'Everything sold this month' } })
export const WithAction = meta.story({ args: { action: <Badge>Open</Badge> } })
