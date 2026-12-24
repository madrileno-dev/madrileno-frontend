import { Component, type ReactNode } from 'react'
import { useTranslations } from 'use-intl'
import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'

function ErrorFallback({ message }: { message: string }) {
  const t = useTranslations('error')
  return (
    <main className="mx-auto flex max-w-4xl flex-col items-center px-4 py-8">
      <PageHeader title={t('heading')} />
      <ErrorState message={message} />
      <Button onClick={() => window.location.assign('/')}>{t('back')}</Button>
    </main>
  )
}

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  override render(): ReactNode {
    if (this.state.error !== null) {
      return <ErrorFallback message={this.state.error.message} />
    }
    return this.props.children
  }
}
