import { SkeletonStats } from '@/features/catalyst/components/skeletons/SkeletonStats'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Citation Gaps: three totals, then a row per site. */
export function SitesSkeleton(): JSX.Element {
  return (
    <>
      <SkeletonStats count={3} className="grid-cols-1 gap-2 sm:grid-cols-3" />
      <div className="mt-3">
        <SkeletonTable rows={8} columns={['w-24', 'w-20']} row="h-14" logo />
      </div>
    </>
  )
}
