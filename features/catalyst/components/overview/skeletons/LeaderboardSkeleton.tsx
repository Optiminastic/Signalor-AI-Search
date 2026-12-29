import { Bone } from '@/features/catalyst/components/Bone'

const NAMES = ['w-28', 'w-20', 'w-24', 'w-32', 'w-20', 'w-28', 'w-24']

/** The ranking while it loads: rank, logo, name, meter and the two numbers of each row. */
export function LeaderboardSkeleton(): JSX.Element {
  return (
    <div>
      <div className="flex h-[26px] items-start justify-between border-b border-[var(--cat-card-border)] px-2.5">
        <Bone className="h-3 w-12" />
        <Bone className="h-3 w-24" />
      </div>
      <div className="mt-4 flex flex-col gap-0.5 pt-1">
        {NAMES.map((width, i) => (
          <div key={i} className="flex h-9 items-center gap-2.5 px-2.5">
            <Bone className="h-3 w-3" />
            <Bone className="size-5 rounded-md" />
            <span className="min-w-0 flex-1">
              <Bone className={`h-3 ${width}`} />
            </span>
            <Bone className="hidden h-3.5 w-[88px] @[420px]:block" />
            <Bone className="max-@[420px]:ml-auto h-3 w-9" />
            <Bone className="ml-3 h-3 w-9" />
          </div>
        ))}
      </div>
    </div>
  )
}
