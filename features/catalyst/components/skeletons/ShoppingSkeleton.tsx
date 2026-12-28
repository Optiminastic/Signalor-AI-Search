import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Shopping: the totals, two cards side by side, then the table. */
export function ShoppingSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <SkeletonStats count={4} className="grid-cols-2 gap-3 lg:grid-cols-4" />
      <div className="grid gap-4 lg:grid-cols-2">
        {['a', 'b'].map(key => (
          <SkeletonCard key={key} titled className="p-4">
            <SkeletonBars rows={5} />
          </SkeletonCard>
        ))}
      </div>
      <SkeletonCard className="p-0">
        <SkeletonTable rows={6} columns={['w-20', 'w-16', 'w-16']} />
      </SkeletonCard>
    </div>
  )
}
