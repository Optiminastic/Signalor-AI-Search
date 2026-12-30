import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface ShowcasePanelProps {
  title: string
  /** Small text at the right of the title. */
  aside?: ReactNode
  className?: string
  children: ReactNode
}

/** A white card with a title row, as the dashboard draws them. */
export function ShowcasePanel({
  title,
  aside,
  className,
  children,
}: ShowcasePanelProps): JSX.Element {
  return (
    <div
      className={cn(
        'border-border bg-card flex min-w-0 flex-col overflow-hidden rounded-xl border',
        className,
      )}
    >
      <div className="border-border flex h-11 shrink-0 items-center justify-between gap-3 border-b px-4">
        <p className="text-foreground text-[13px] font-semibold">{title}</p>
        {aside && <span className="text-muted-foreground shrink-0 text-[12px]">{aside}</span>}
      </div>
      {children}
    </div>
  )
}
