import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Actions: two groups of work, one row per action. */
export function ActionsSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      {[5, 4].map(rows => (
        <SkeletonCard key={rows} className="p-0">
          <SkeletonTable rows={rows} columns={['w-20', 'w-16', 'w-24']} row="h-14" />
        </SkeletonCard>
      ))}
    </div>
  )
}
