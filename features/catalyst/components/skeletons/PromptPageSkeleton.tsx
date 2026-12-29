import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { SkeletonHeading } from '@/features/catalyst/components/skeletons/SkeletonHeading'
import { SkeletonTabs } from '@/features/catalyst/components/skeletons/SkeletonTabs'

/** One prompt: its title and tabs, two trend cards, then the answer. */
export function PromptPageSkeleton(): JSX.Element {
  return (
    <div className="@container">
      <SkeletonHeading />
      <SkeletonTabs count={3} />
      <Bone onPage className="my-3 h-8 w-64 rounded-lg" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-2">
        {['a', 'b'].map(key => (
          <SkeletonCard key={key} titled>
            <SkeletonChart height={190} />
          </SkeletonCard>
        ))}
      </div>
      <SkeletonCard className="mt-3 p-5">
        <SkeletonTabs count={4} />
        <div className="mt-5 grid gap-8 @3xl:grid-cols-2">
          <div className="flex flex-col gap-3">
            {['w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-full', 'w-2/3'].map((width, i) => (
              <Bone key={i} className={`h-3 ${width}`} />
            ))}
          </div>
          <SkeletonBars rows={6} />
        </div>
      </SkeletonCard>
    </div>
  )
}
