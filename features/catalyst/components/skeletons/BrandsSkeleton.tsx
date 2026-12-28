import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'

/** Settings > Brands: a card per brand with its number and line. */
export function BrandsSkeleton(): JSX.Element {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 @xl:grid-cols-2 @4xl:grid-cols-3">
      {['a', 'b', 'c'].map(key => (
        <SkeletonCard key={key}>
          <div className="flex items-center gap-3">
            <Bone className="size-9 rounded-lg" />
            <Bone className="h-3.5 w-28" />
          </div>
          <div className="mt-5 flex items-end justify-between">
            <Bone className="h-7 w-16" />
            <Bone className="h-10 w-[110px]" />
          </div>
          <Bone className="mt-5 h-8 w-full rounded-lg" />
        </SkeletonCard>
      ))}
    </div>
  )
}
