import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

const HATCH =
  'hidden w-10 shrink-0 bg-[repeating-linear-gradient(-45deg,var(--border)_0_1px,transparent_1px_8px)] lg:block'

interface FrameSectionProps {
  id?: string
  labelledBy: string
  /** Diagonal-ruled strips down both sides. */
  hatched?: boolean
  className?: string
  children: ReactNode
}

/** The ruled column the whole page sits in. */
export function Frame({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="px-3 sm:px-6">
      <div className="border-border mx-auto max-w-[1240px] border-x">{children}</div>
    </div>
  )
}

/** One section of the frame, closed by a rule. `scroll-mt` keeps its title clear of the menu. */
export function FrameSection({
  id,
  labelledBy,
  hatched = false,
  className,
  children,
}: FrameSectionProps): JSX.Element {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className="border-border flex scroll-mt-20 border-b"
    >
      {hatched && <div aria-hidden className={cn(HATCH, 'border-border border-r')} />}
      <div className={cn('min-w-0 flex-1', className)}>{children}</div>
      {hatched && <div aria-hidden className={cn(HATCH, 'border-border border-l')} />}
    </section>
  )
}

interface FrameHeadingProps {
  id: string
  title: string
  /** Second line of the title, in grey. */
  quiet?: string
  text: string
  className?: string
}

/** A centred title and one line under it. */
export function FrameHeading({
  id,
  title,
  quiet,
  text,
  className,
}: FrameHeadingProps): JSX.Element {
  return (
    <div className={cn('border-border border-b px-5 py-14 text-center sm:py-16', className)}>
      <h2
        id={id}
        className="text-foreground text-3xl leading-[1.12] font-medium tracking-tight text-balance sm:text-[2.6rem]"
      >
        {title}
        {quiet && <span className="text-muted-foreground block">{quiet}</span>}
      </h2>
      <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-balance">
        {text}
      </p>
    </div>
  )
}

export interface FrameCellProps {
  title: string
  text: string
  picture: ReactNode
  /** Overrides the picture area's height and padding. */
  pictureClassName?: string
  className?: string
}

/** A picture with a title and text under it: one cell of a two-column grid. */
export function FrameCell({
  title,
  text,
  picture,
  pictureClassName,
  className,
}: FrameCellProps): JSX.Element {
  return (
    <li className={cn('flex min-w-0 flex-col', className)}>
      <div
        className={cn(
          'flex h-[340px] items-center justify-center overflow-hidden',
          pictureClassName,
        )}
      >
        {picture}
      </div>
      <div className="px-6 pb-8">
        <h3 className="text-foreground text-[17px] font-semibold tracking-tight">{title}</h3>
        <p className="text-muted-foreground mt-1.5 text-[15px] leading-relaxed text-pretty">
          {text}
        </p>
      </div>
    </li>
  )
}
