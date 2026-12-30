import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface BoardLaneProps {
  title: string
  count: number
  /** The lane that waits for the visitor: ringed in the brand colour, count filled. */
  highlighted?: boolean
  className?: string
  children: ReactNode
}

/** One column of the approvals board. */
export function BoardLane({
  title,
  count,
  highlighted = false,
  className,
  children,
}: BoardLaneProps): JSX.Element {
  return (
    <section
      aria-label={title}
      className={cn(
        'bg-muted flex min-w-0 flex-col rounded-2xl p-1.5',
        highlighted && 'ring-primary/45 ring-1',
        className,
      )}
    >
      <h3 className="text-foreground flex h-10 items-center justify-between px-2.5 text-[13.5px] font-medium">
        {title}
        <span
          className={cn(
            'min-w-5 rounded-md px-1.5 text-center text-[12px] leading-5 tabular-nums',
            highlighted ? 'bg-primary-strong text-white' : 'bg-card text-muted-foreground',
          )}
        >
          {count}
        </span>
      </h3>
      <div className="flex flex-1 flex-col gap-1.5">{children}</div>
    </section>
  )
}
