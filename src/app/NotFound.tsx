import { useTranslations } from 'use-intl'
import { PageHeader } from '@/components/page-header'
import { TextLink } from '@/components/text-link'

export function NotFound() {
  const t = useTranslations('notFound')
  return (
    <section className="flex flex-col gap-4">
      <title>{t('pageTitle')}</title>
      <PageHeader title={t('heading')} />
      <p className="text-muted-foreground">
        {t('body')}
        <TextLink to="/">{t('link')}</TextLink>
      </p>
    </section>
  )
}
