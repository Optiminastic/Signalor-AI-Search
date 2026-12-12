import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface BentoCardProps {
  title: string
  text: string
  /** The mock product UI shown above the title. */
  children: ReactNode
  dark?: boolean
  className?: string
}

/** One bento cell: the product piece on top, a title and one line below. */
export function BentoCard({
  title,
  text,
  children,
  dark = false,
  className,
}: BentoCardProps): JSX.Element {
  return (
    <li
      className={cn(
        'flex flex-col justify-between gap-6 rounded-2xl p-5 sm:p-6',
        dark
          ? 'bg-neutral-950 text-white ring-1 ring-white/10 dark:bg-neutral-900'
          : 'bg-card ring-border shadow-sm ring-1 shadow-black/5',
        className,
      )}
    >
      <div>{children}</div>
      <div>
        <h3 className={cn('text-[15px] font-semibold', dark ? 'text-white' : 'text-foreground')}>
          {title}
        </h3>
        <p
          className={cn(
            'mt-1 text-[13.5px] leading-relaxed',
            dark ? 'text-white/65' : 'text-muted-foreground',
          )}
        >
          {text}
        </p>
      </div>
    </li>
  )
}
