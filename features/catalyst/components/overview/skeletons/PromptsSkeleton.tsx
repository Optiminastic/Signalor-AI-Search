import { Bone } from '@/features/catalyst/components/Bone'

const PROMPTS = ['w-4/5', 'w-3/5', 'w-3/4', 'w-1/2', 'w-2/3']

/** The headline share, its two tiles, the answers bar and its legend. */
function Top(): JSX.Element {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2.5">
          <Bone className="h-9 w-20" />
          <Bone className="h-3 w-44" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Bone className="h-[52px] w-36 rounded-xl" />
          <Bone className="h-[52px] w-36 rounded-xl" />
        </div>
      </div>
      <div className="flex flex-col gap-2 pt-[22px]">
        <Bone className="h-11" />
        <Bone className="h-4 w-3/5" />
      </div>
    </>
  )
}

/** Prompt performance while it loads: the numbers, the answers bar and the top prompts. */
export function PromptsSkeleton(): JSX.Element {
  return (
    <>
      <Top />
      <div>
        <div className="flex h-6 items-start justify-between border-b border-[var(--cat-card-border)]">
          <Bone className="h-3 w-20" />
          <Bone className="h-3 w-24" />
        </div>
        <div className="divide-y divide-[var(--cat-card-border)]">
          {PROMPTS.map(width => (
            <div key={width} className="flex h-8 items-center gap-3">
              <Bone className="size-2 rounded-[2px]" />
              <span className="min-w-0 flex-1">
                <Bone className={`h-3 ${width}`} />
              </span>
              <Bone className="h-3 w-9" />
              <Bone className="h-3 w-7" />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
