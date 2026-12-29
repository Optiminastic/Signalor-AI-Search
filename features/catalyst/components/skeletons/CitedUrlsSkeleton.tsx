import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Cited URLs: four totals, the filters, then the pages. */
export function CitedUrlsSkeleton(): JSX.Element {
  return (
    <>
      <SkeletonStats count={4} className="grid-cols-2 gap-2 md:grid-cols-4" />
      <Bone className="h-9 w-[420px] max-w-full rounded-lg" />
      <SkeletonTable rows={10} columns={['w-20', 'w-16', 'w-14']} row="h-14" logo />
    </>
  )
}
