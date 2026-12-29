import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'

/** Trends: five totals, the weekly chart, then engines and visits. */
export function TrendsSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <SkeletonStats count={5} className="grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5" />
      <SkeletonCard titled className="p-3">
        <SkeletonChart height={260} />
      </SkeletonCard>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <SkeletonCard titled className="p-3">
          <SkeletonBars rows={4} row="h-11" />
        </SkeletonCard>
        <SkeletonCard titled className="p-3">
          <SkeletonBars rows={4} row="h-11" />
        </SkeletonCard>
      </div>
    </div>
  )
}
