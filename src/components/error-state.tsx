/**
 * Data that could not be loaded. When older data is still on screen use StaleNotice. A retry
 * moves the focus to the closest element around it with `tabIndex={-1}`: the page's main,
 * unless a section has its own.
 */
import type { MouseEvent } from 'react'
import { useTranslations } from 'use-intl'
import { Button } from '@/components/ui/button'

function focusRegionAround(button: HTMLElement) {
  button.closest<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true })
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useTranslations('error')
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p role="alert" className="text-destructive">
        {message}
      </p>
      {onRetry && (
        <Button
          variant="outline"
          onClick={(event: MouseEvent<HTMLElement>) => {
            focusRegionAround(event.currentTarget)
            onRetry()
          }}
        >
          {t('retry')}
        </Button>
      )}
    </div>
  )
}
