import { Bone } from '@/features/catalyst/components/Bone'

/** One row per tracked AI engine. */
const ROWS = ['w-14', 'w-12', 'w-16', 'w-11']

/** Visibility by engine while it loads: a meter per engine and the three numbers below. */
export function EnginesSkeleton(): JSX.Element {
  return (
    <>
      <div className="flex flex-col gap-3">
        {ROWS.map(width => (
          <div key={width} className="flex h-[18px] items-center gap-2.5">
            <Bone className="size-3.5" />
            <span className="w-[76px] shrink-0">
              <Bone className={`h-3 ${width}`} />
            </span>
            <Bone className="h-3.5 w-[78px]" />
            <Bone className="ml-auto h-3 w-16" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4 border-t border-[var(--cat-card-border)] pt-4">
        {['a', 'b', 'c'].map(key => (
          <div key={key} className="flex flex-col gap-2">
            <Bone className="h-5 w-12" />
            <Bone className="h-3 w-16" />
          </div>
        ))}
      </div>
    </>
  )
}
