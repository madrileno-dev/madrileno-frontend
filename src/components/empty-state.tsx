/** A list or page that loaded and has nothing to show. When loading failed use ErrorState. */
export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      <p className="font-medium">{title}</p>
      {body !== undefined && <p className="text-sm text-muted-foreground">{body}</p>}
    </div>
  )
}
