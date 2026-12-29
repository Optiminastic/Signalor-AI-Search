import { Bone } from '@/features/catalyst/components/Bone'

interface SkeletonStatsProps {
  count: number
  /** Grid columns, the same as the real row of numbers. */
  className: string
}

/** A row of number tiles while they load. */
export function SkeletonStats({ count, className }: SkeletonStatsProps): JSX.Element {
  return (
    <div className={`grid ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="cat-card-edge flex min-w-0 flex-col gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-4"
        >
          <Bone className="h-3 w-24" />
          <Bone className="h-6 w-16" />
          <Bone className="h-3 w-28 max-w-full" />
        </div>
      ))}
    </div>
  )
}
