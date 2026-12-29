import { Bone } from '@/features/catalyst/components/Bone'
import { SkeletonBars } from '@/features/catalyst/components/skeletons/SkeletonBars'
import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'

/** Signals > Prompts: the gauge, the trend, the engine bars, then the table. */
export function PromptsSkeleton(): JSX.Element {
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-px border-b border-[var(--cat-border)] bg-[var(--cat-border)] @2xl:grid-cols-2 @5xl:grid-cols-[236px_minmax(0,1fr)_330px]">
        <div className="bg-[var(--cat-card)] px-4 py-4 @3xl:px-5">
          <Bone className="h-3.5 w-24" />
          <svg
            aria-hidden
            viewBox="0 0 220 118"
            className="mx-auto mt-2 w-full max-w-[220px] animate-pulse motion-reduce:animate-none"
          >
            <path
              d="M22 104A88 88 0 0 1 198 104"
              fill="none"
              stroke="var(--cat-hover)"
              strokeWidth={19}
            />
          </svg>
          <Bone className="mx-auto mt-4 h-3 w-32" />
        </div>
        <div className="bg-[var(--cat-card)] px-4 py-4 @2xl:order-last @2xl:col-span-2 @3xl:px-5 @5xl:order-none @5xl:col-span-1">
          <div className="mb-3 flex gap-9">
            <Bone className="h-10 w-20" />
            <Bone className="h-10 w-20" />
          </div>
          <SkeletonChart height={186} />
        </div>
        <div className="bg-[var(--cat-card)] px-4 py-4 @3xl:px-5">
          <Bone className="mb-2 h-3.5 w-24" />
          <SkeletonBars rows={4} row="h-[34px]" />
        </div>
      </div>
      <SkeletonTable
        rows={8}
        columns={['w-28', 'w-12', 'w-16', 'w-20', 'w-14', 'w-12']}
        row="h-[54px]"
      />
    </>
  )
}
