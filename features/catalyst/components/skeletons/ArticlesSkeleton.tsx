import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Content: a row per article. */
export function ArticlesSkeleton(): JSX.Element {
  return (
    <SkeletonCard className="p-0">
      <SkeletonTable rows={8} columns={['w-32', 'w-14', 'w-14', 'w-16', 'w-20']} row="h-14" />
    </SkeletonCard>
  )
}
