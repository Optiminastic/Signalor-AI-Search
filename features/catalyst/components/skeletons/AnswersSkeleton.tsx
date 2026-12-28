import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** AI mentions: the totals, share per brand, then the questions. */
export function AnswersSkeleton(): JSX.Element {
  return (
    <>
      <SkeletonStats count={4} className="grid-cols-2 gap-3 lg:grid-cols-4" />
      <SkeletonCard titled className="p-4">
        <SkeletonBars rows={5} />
      </SkeletonCard>
      <SkeletonCard className="p-0">
        <SkeletonTable rows={8} columns={['w-20', 'w-16', 'w-14']} />
      </SkeletonCard>
    </>
  )
}
