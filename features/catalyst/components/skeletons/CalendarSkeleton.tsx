import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'

/** Calendar: the month and its buttons, then the grid of days. */
export function CalendarSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <Bone onPage className="h-6 w-44" />
        <Bone onPage className="h-[34px] w-52 shrink rounded-lg" />
      </div>
      <SkeletonCard className="overflow-hidden p-0">
        <div className="-mr-px -mb-px grid grid-cols-7">
          {Array.from({ length: 35 }, (_, day) => (
            <div
              key={day}
              className="flex h-24 min-w-0 flex-col gap-2.5 border-r border-b border-[var(--cat-border)] p-2.5"
            >
              <Bone className="h-3 w-5" />
              {day % 3 === 1 && <Bone className="h-5 rounded-md" />}
            </div>
          ))}
        </div>
      </SkeletonCard>
    </div>
  )
}
