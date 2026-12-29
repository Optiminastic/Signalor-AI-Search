import type { ReactNode } from 'react'

import { CalmBackdrop } from '@/features/site/components/home/CalmBackdrop'

interface VisualStageProps {
  /** What the picture shows, read out as one image. */
  label: string
  children: ReactNode
}

/** The calm backdrop a product piece sits on: a soft tint of the brand red over a faint grid. */
export function VisualStage({ label, children }: VisualStageProps): JSX.Element {
  return (
    <div
      role="img"
      aria-label={label}
      className="bg-muted ring-border relative isolate flex w-full items-center justify-center overflow-hidden rounded-3xl px-3 py-6 ring-1 sm:px-6 sm:py-10 lg:px-9"
    >
      <CalmBackdrop />
      <div className="w-full max-w-xl [&>*]:max-w-none">{children}</div>
    </div>
  )
}
