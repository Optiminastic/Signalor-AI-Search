import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Social: the totals, then threads beside the share of voice. */
export function SocialSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <SkeletonStats count={4} className="grid-cols-2 gap-2 xl:grid-cols-4" />
      <div className="grid items-start gap-2 xl:grid-cols-3">
        <SkeletonCard titled className="p-3 xl:col-span-2">
          <SkeletonTable rows={8} columns={['w-20', 'w-16']} row="h-14" logo />
        </SkeletonCard>
        <SkeletonCard titled className="p-3">
          <SkeletonBars rows={6} row="h-10" />
        </SkeletonCard>
      </div>
    </div>
  )
}
