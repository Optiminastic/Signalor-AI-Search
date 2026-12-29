import { Bone } from '@/features/catalyst/components/Bone'
import { OverviewCards } from '@/features/catalyst/components/overview/OverviewCards'
import { LOADING_OVERVIEW } from '@/features/catalyst/overview-loading'

/** The whole Overview as a skeleton, for the first visit: the real cards, still empty. */
export function OverviewLoading(): JSX.Element {
  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-1">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">
            Overview
          </h1>
          <Bone onPage className="mt-1.5 h-3.5 w-64 max-w-full" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Bone onPage className="h-[34px] w-56 rounded-lg" />
          <Bone onPage className="h-[34px] w-24 rounded-lg" />
          <Bone onPage className="h-[34px] w-28 rounded-lg" />
        </div>
      </header>
      <OverviewCards {...LOADING_OVERVIEW} pending />
    </div>
  )
}
