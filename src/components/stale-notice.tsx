/** A failed refresh while older data stays on screen. */
import type { ReactNode } from 'react'

export function StaleNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="text-sm text-destructive">
      {children}
    </p>
  )
}
