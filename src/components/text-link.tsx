/** A link to another page of the app. For an action use Button with the link variant. */
import type { ComponentProps } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn('text-primary underline underline-offset-4', className)} {...props} />
}
