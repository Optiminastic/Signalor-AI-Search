'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useAnalysisProgress } from '@/hooks/useAnalysisProgress'
import { AlertTriangle } from '@/lib/icons'
import { routes } from '@/lib/routes'

import { AnalysisStory } from './_story/AnalysisStory'
import { furthest, stageFor, type Stage } from './_story/stages'

/**
 * The stage to show: the furthest one reached, so the story never steps back when
 * tools finish out of order (React's "adjust state while rendering" pattern).
 */
function useStage(status: string, progress: number, phase: string): Stage {
  const now = stageFor({ status, progress, phase })
  const [stage, setStage] = useState<Stage>(now)
  const next = furthest(stage, now)
  if (next !== stage) setStage(next)
  return next
}

/** The one thing a stalled run must say: it stopped, and where to go next. */
function FailedCard(): JSX.Element {
  const router = useRouter()
  return (
    <div className="flex flex-col items-center text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-amber-100 text-amber-600">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <p className="text-foreground mt-4 text-[15px] font-semibold">Analysis didn&apos;t finish</p>
      <p className="mt-1 max-w-[320px] text-[12.5px] text-neutral-500">
        It stalled before completing — usually a hiccup on our side. Your brand is saved; just start
        it again from the dashboard.
      </p>
      <PrimaryButton
        wrapperClassName="mt-4 w-full"
        className="w-full"
        onClick={() => router.push(routes.dashboard)}
      >
        Back to dashboard
      </PrimaryButton>
    </div>
  )
}

/**
 * While an analysis runs: the animated story of the current stage and the percentage,
 * nothing else. When the run completes, useAnalysisProgress moves to the dashboard.
 */
export default function LoadingPage(): JSX.Element {
  const { progress, phase, done, failed, status } = useAnalysisProgress()
  const stage = useStage(status, progress, phase)

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-[#fbfaf8] px-6 py-10 font-sans">
      <div className="w-full max-w-[560px] rounded-2xl border border-black/[0.07] bg-white p-8 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_10px_30px_rgba(16,24,40,0.06)]">
        {failed ? (
          <FailedCard />
        ) : (
          <div className="flex flex-col items-center">
            <AnalysisStory stage={done ? 'planning' : stage} />
            <span
              className="text-foreground mt-6 text-[52px] leading-none font-bold tracking-tight tabular-nums"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Analysis progress"
            >
              {progress}
              <span className="text-[26px] text-neutral-300">%</span>
            </span>
          </div>
        )}
      </div>
    </main>
  )
}
