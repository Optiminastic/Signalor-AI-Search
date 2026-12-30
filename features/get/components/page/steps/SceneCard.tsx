import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface SceneCardProps {
  title: string
  aside?: ReactNode
  className?: string
  children: ReactNode
}

/** A titled card in a step's scene. */
export function SceneCard({ title, aside, className, children }: SceneCardProps): JSX.Element {
  return (
    <div
      className={cn(
        'bg-card border-border flex min-w-0 flex-col rounded-xl border p-4 text-left shadow-xs sm:p-5',
        className,
      )}
    >
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="text-foreground text-[14px] font-medium">{title}</p>
        {aside}
      </div>
      {children}
    </div>
  )
}
