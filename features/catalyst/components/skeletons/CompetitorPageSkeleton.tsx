import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { SkeletonHeading } from '@/features/catalyst/components/skeletons/SkeletonHeading'
import { SkeletonStrip } from '@/features/catalyst/components/skeletons/SkeletonStrip'
import { SkeletonTabs } from '@/features/catalyst/components/skeletons/SkeletonTabs'

/** One competitor: header and tabs, the numbers side by side, then two charts. */
export function CompetitorPageSkeleton(): JSX.Element {
  return (
    <div className="@container">
      <SkeletonHeading />
      <SkeletonTabs count={5} />
      <div className="mt-3 flex flex-col gap-3">
        <SkeletonStrip count={4} note />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <SkeletonCard titled>
            <SkeletonChart height={280} />
          </SkeletonCard>
          <SkeletonCard titled>
            <Bone className="h-[280px] rounded-xl" />
          </SkeletonCard>
        </div>
      </div>
    </div>
  )
}
