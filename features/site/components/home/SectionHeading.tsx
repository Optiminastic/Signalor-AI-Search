import type { ReactNode } from 'react'
import { Reveal } from '@/features/site/components/motion/reveal'

interface SectionHeadingProps {
  id: string
  title: string
  /** Optional line under the title. */
  text?: string
  /** Optional button or link shown on the right (below on phones). */
  action?: ReactNode
}

/** The one section header on the home page: title left, optional text, optional action right. */
export function SectionHeading({ id, title, text, action }: SectionHeadingProps): JSX.Element {
  return (
    <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-xl">
        <h2
          id={id}
          className="text-foreground text-3xl leading-[1.15] font-medium tracking-tight text-balance sm:text-4xl"
        >
          {title}
        </h2>
        {text && <p className="text-muted-foreground mt-3 text-[15px] leading-relaxed">{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  )
}
