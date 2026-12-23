import { useState } from 'react'
import { useTranslations } from 'use-intl'
import { useInstantFormatter } from '@/api/datetime'
import { usePriceFormatter } from '@/features/auctions/format'
import { PAGE_SIZE, useAuctionsPage, type AuctionSummary } from '@/features/auctions/queries'
import { useAuctionLabels } from '@/features/auctions/labels'
import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { LoadingState } from '@/components/loading-state'
import { PageHeader } from '@/components/page-header'
import { StaleNotice } from '@/components/stale-notice'
import { TextLink } from '@/components/text-link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function AuctionCard({ auction }: { auction: AuctionSummary }) {
  const t = useTranslations('auction')
  const formatInstant = useInstantFormatter()
  const price = usePriceFormatter()
  const label = useAuctionLabels()
  return (
    <li>
      <Card className="h-full">
        <CardHeader>
          <CardTitle>
            <TextLink to={`/auctions/${auction.id}`}>
              {auction.wineName}
              {auction.vintage != null ? ` ${String(auction.vintage)}` : ''}
            </TextLink>
          </CardTitle>
          <CardAction>
            <Badge variant={auction.status === 'Open' ? 'default' : 'secondary'}>
              {label.status(auction.status)}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-2 text-sm">
          <p className="text-muted-foreground">
            {label.color(auction.color)} · {auction.region} · {auction.producerName}
          </p>
          <p className="mt-auto">
            <strong className="text-base">{price(auction.currentPrice, auction.currency)}</strong>
            <span className="text-muted-foreground">
              {' · '}
              {t('ends', { when: formatInstant(auction.endsAt) })}
            </span>
          </p>
        </CardContent>
      </Card>
    </li>
  )
}

export function AuctionsPage() {
  const t = useTranslations('auction')
  const [offset, setOffset] = useState(0)
  const { data: page, isPending, isLoadingError, isRefetchError, refetch } = useAuctionsPage(offset)

  return (
    <section className="flex flex-col gap-6">
      <title>{t('listPageTitle')}</title>
      <PageHeader title={t('listHeading')} />
      {isPending && <LoadingState>{t('loadingList')}</LoadingState>}
      {isLoadingError && <ErrorState message={t('errorList')} onRetry={() => void refetch()} />}
      {isLoadingError && offset > 0 && (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
        >
          {t('prev')}
        </Button>
      )}
      {isRefetchError && <StaleNotice>{t('listStale')}</StaleNotice>}
      {page &&
        (page.items.length === 0 ? (
          <EmptyState title={t('empty')} />
        ) : (
          <>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {page.items.map((auction) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
            </ul>
            <nav className="flex items-center justify-between gap-4">
              <Button
                variant="outline"
                size="sm"
                disabled={offset === 0}
                onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
              >
                {t('prev')}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t('pageRange', {
                  from: offset + 1,
                  to: Math.min(offset + PAGE_SIZE, page.total),
                  total: page.total,
                })}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={offset + PAGE_SIZE >= page.total}
                onClick={() => setOffset(offset + PAGE_SIZE)}
              >
                {t('next')}
              </Button>
            </nav>
          </>
        ))}
    </section>
  )
}
