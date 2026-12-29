import { Bone } from '@/features/catalyst/components/Bone'

/** A page's title and the line under it, on the grey page. */
export function SkeletonHeading(): JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 pb-4">
      <Bone onPage className="h-5 w-40" />
      <Bone onPage className="h-3.5 w-80 max-w-full" />
    </div>
  )
}
