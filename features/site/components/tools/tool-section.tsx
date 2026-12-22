import type { ReactNode } from 'react'

import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { cn } from '@/features/site/lib/utils'
import { Reveal } from '@/features/site/components/motion/reveal'

interface ToolSectionProps {
  id: string
  /** Plain Rail eyebrow, e.g. `How it works`. */
  eyebrow: string
  title: string
  intro?: ReactNode
  children: ReactNode
  className?: string
  /** Fade the body in as one block. Turn off when the body staggers its own items. */
  revealBody?: boolean
}

/** One guide section on a free-tool page: a ruled band inside the page rail. */
export function ToolSection({
  id,
  eyebrow,
  title,
  intro,
  children,
  className,
  revealBody = true,
}: ToolSectionProps): React.JSX.Element {
  return (
    <section
      aria-labelledby={id}
      className={cn('border-border relative border-t px-6 py-14 lg:px-12 lg:py-16', className)}
    >
      <GridCornerHandles top />
      <Reveal>
        <p className="text-primary-ink text-[12px] font-semibold tracking-[0.18em] uppercase">
          {eyebrow}
        </p>
        <h2
          id={id}
          className="text-foreground mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          {title}
        </h2>
        {intro && (
          <div className="text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed">
            {intro}
          </div>
        )}
      </Reveal>
      {revealBody ? (
        <Reveal className="mt-10" delay={0.08}>
          {children}
        </Reveal>
      ) : (
        <div className="mt-10">{children}</div>
      )}
    </section>
  )
}
