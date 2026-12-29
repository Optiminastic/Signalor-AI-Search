import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonStrip } from '@/features/catalyst/components/skeletons/SkeletonStrip'

/** A competitor's Sources tab: site types, then sites beside their pages. */
export function SourcesSkeleton(): JSX.Element {
  return (
    <>
      <SkeletonStrip count={5} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @4xl:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
        <SkeletonCard titled>
          <SkeletonBars rows={8} row="h-10" />
        </SkeletonCard>
        <SkeletonCard titled>
          <SkeletonBars rows={5} row="h-[88px]" />
        </SkeletonCard>
      </div>
    </>
  )
}
