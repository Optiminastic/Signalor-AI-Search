import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'

/** A brand's logo and name, its number, bar and count. */
function Score(): JSX.Element {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-3">
        <Bone className="size-[34px] rounded-lg" />
        <div className="flex flex-col gap-2">
          <Bone className="h-3.5 w-28" />
          <Bone className="h-3 w-24" />
        </div>
      </div>
      <Bone className="mt-1 h-7 w-20" />
      <Bone className="h-1.5 rounded-full" />
      <Bone className="h-3 w-36" />
    </div>
  )
}

/** Competitors: your wide card, then one card per competitor. */
export function CompetitorsSkeleton(): JSX.Element {
  return (
    <div className="@container">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
        <SkeletonCard className="grid gap-8 p-5 @2xl:col-span-2 @2xl:grid-cols-2">
          <Score />
          <div className="flex flex-col gap-5">
            <Bone className="h-3.5 w-56 max-w-full" />
            {['w-full', 'w-5/6', 'w-11/12'].map(width => (
              <Bone key={width} className={`h-3 ${width}`} />
            ))}
          </div>
        </SkeletonCard>
        {['a', 'b', 'c', 'd'].map(key => (
          <SkeletonCard key={key}>
            <Score />
            <div className="mt-4 flex justify-between border-t border-[var(--cat-border)] pt-4">
              <Bone className="h-3 w-28" />
              <Bone className="h-3 w-20" />
            </div>
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
