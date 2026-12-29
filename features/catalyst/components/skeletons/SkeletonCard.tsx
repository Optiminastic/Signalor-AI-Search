import type { ReactNode } from 'react'

import { Bone } from '@/features/catalyst/components/Bone'

interface SkeletonCardProps {
  /** Shows a title and a line under it. */
  titled?: boolean
  className?: string
  children: ReactNode
}

/** A card's outline while its content loads. */
export function SkeletonCard({
  titled = false,
  className = 'p-5',
  children,
}: SkeletonCardProps): JSX.Element {
  return (
    <div
      className={`cat-card-edge min-w-0 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] ${className}`}
    >
      {titled && (
        <div className="mb-4 flex flex-col gap-2">
          <Bone className="h-3.5 w-36" />
          <Bone className="h-3 w-52 max-w-full" />
        </div>
      )}
      {children}
    </div>
  )
}
