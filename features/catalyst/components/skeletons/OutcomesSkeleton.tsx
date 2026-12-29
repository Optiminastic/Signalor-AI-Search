import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Results: the totals, how far things got, then every row. */
export function OutcomesSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <SkeletonStats count={4} className="grid-cols-2 gap-3 lg:grid-cols-4" />
      <SkeletonCard titled className="p-4">
        <SkeletonBars rows={4} />
      </SkeletonCard>
      <SkeletonCard className="p-0">
        <SkeletonTable rows={7} columns={['w-20', 'w-16', 'w-24']} row="h-14" />
      </SkeletonCard>
    </div>
  )
}
