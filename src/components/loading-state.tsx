import type { ReactNode } from 'react'

export function LoadingState({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground">{children}</p>
}
