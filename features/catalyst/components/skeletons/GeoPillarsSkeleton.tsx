import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** AI readiness: the total and six pillars beside the AI bots, then the pages table. */
export function GeoPillarsSkeleton(): JSX.Element {
  return (
    <div className="@container">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 pb-4 @3xl:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Bone className="h-8 w-24" />
          <SkeletonBars rows={6} row="h-[40px]" />
        </div>
        <div className="flex flex-col gap-3">
          <Bone className="h-3 w-16" />
          <SkeletonBars rows={10} row="h-[35px]" />
        </div>
      </div>
      <SkeletonTable rows={5} columns={['w-20', 'w-24']} logo />
    </div>
  )
}
