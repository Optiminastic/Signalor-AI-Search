import type { ReactNode } from 'react'

import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'
import { cn } from '@/lib/utils'

interface VisualCardProps {
  title: ReactNode
  children: ReactNode
  className?: string
}

/** One piece of the product, up close, marked as an example. Its contents adapt to the card's own width. */
export function VisualCard({ title, children, className }: VisualCardProps): JSX.Element {
  return (
    <div
      className={cn(
        'bg-card ring-border w-full rounded-2xl p-4 shadow-lg ring-1 shadow-black/5 sm:p-5',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="text-muted-foreground min-w-0 text-[13px]">{title}</div>
        <ExampleTag />
      </div>
      <div className="@container flex-1">{children}</div>
    </div>
  )
}
