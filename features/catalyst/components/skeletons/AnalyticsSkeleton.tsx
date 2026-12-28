import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'

/** Analytics: four totals, the sessions line, then two lists. */
export function AnalyticsSkeleton(): JSX.Element {
  return (
    <div className="space-y-2">
      <SkeletonStats count={4} className="gap-2 sm:grid-cols-2 lg:grid-cols-4" />
      <SkeletonCard titled className="p-3">
        <SkeletonChart height={180} />
      </SkeletonCard>
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {['a', 'b'].map(key => (
          <SkeletonCard key={key} titled className="p-3">
            <SkeletonBars rows={5} />
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
