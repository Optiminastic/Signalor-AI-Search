import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Backlinks > Overview: the comparison table, two trends, then two tables. */
export function BacklinksSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <SkeletonCard className="p-0">
        <SkeletonTable rows={4} columns={['w-14', 'w-20', 'w-20', 'w-16', 'w-16']} logo />
      </SkeletonCard>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {['a', 'b'].map(key => (
          <SkeletonCard key={key} titled>
            <SkeletonChart height={210} />
          </SkeletonCard>
        ))}
        {['c', 'd'].map(key => (
          <SkeletonCard key={key} titled>
            <SkeletonBars rows={6} row="h-10" />
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
