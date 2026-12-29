import { Bone } from '@/features/catalyst/components/Bone'

const TYPES = ['w-24', 'w-32', 'w-20', 'w-28', 'w-24', 'w-36', 'w-20', 'w-28']

/** Domain analysis while it loads: the empty ring and the list of site types. */
export function DomainsSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative grid size-[210px] shrink-0 place-items-center">
        {/* The donut's own thickness: 30 of its 180 units, drawn at 210px. */}
        <span
          aria-hidden
          className="absolute inset-0 animate-pulse rounded-full border-[35px] border-[var(--cat-hover)] motion-reduce:animate-none"
        />
        <Bone className="h-7 w-14" />
      </div>
      <div className="w-full">
        <div className="flex h-[25px] items-start justify-between">
          <Bone className="h-3 w-10" />
          <Bone className="h-3 w-28" />
        </div>
        {TYPES.map((width, i) => (
          <div
            key={i}
            className="flex h-[36.5px] items-center gap-2.5 border-t border-[var(--cat-border)]"
          >
            <Bone className="size-2.5 rounded-[3px]" />
            <Bone className={`h-3 ${width}`} />
            <Bone className="ml-auto h-3 w-9" />
          </div>
        ))}
      </div>
    </div>
  )
}
