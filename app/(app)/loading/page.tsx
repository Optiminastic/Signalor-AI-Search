'use client'

import { useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useAnalysisProgress } from '@/hooks/useAnalysisProgress'
import { AlertTriangle, Check } from '@/lib/icons'
import { routes } from '@/lib/routes'

import { AnalysisStory } from './_story/AnalysisStory'
import { furthest, stageFor, STAGES, type Stage } from './_story/stages'

/** The four stages of the story, in order, with what each one is doing. The live
 * backend phase replaces the fallback line as soon as the first poll lands. */
const STEPS: Record<Stage, { label: string; fallback: string }> = {
  crawling: {
    label: 'Crawling your site',
    fallback: 'Fetching robots.txt, your sitemap and pages',
  },
  preparing: {
    label: 'Preparing prompts for AI engines',
    fallback: 'Asking ChatGPT, Claude, Gemini and Perplexity',
  },
  scoring: {
    label: 'Scoring your six pillars',
    fallback: 'Measuring speed, schema, content and trust',
  },
  planning: { label: 'Planning your actions', fallback: 'Ranking fixes by impact' },
}

type StepState = 'done' | 'active' | 'next'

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

function StepDot({ state }: { state: StepState }): JSX.Element {
  if (state === 'done') {
    return (
      <span className="bg-primary-strong grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-white">
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>
    )
  }
  if (state === 'active') {
    return (
      <span className="border-primary grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-2 bg-white">
        <span className="bg-primary h-1.5 w-1.5 rounded-full" />
      </span>
    )
  }
  return <span className="h-[18px] w-[18px] shrink-0 rounded-full border-2 border-neutral-200" />
}

function labelClass(state: StepState): string {
  if (state === 'active') return 'text-foreground text-[13.5px] font-semibold'
  if (state === 'done') return 'text-[13.5px] text-neutral-500'
  return 'text-[13.5px] text-neutral-400'
}

interface StepRowProps {
  label: string
  state: StepState
  last: boolean
  children?: ReactNode
}

/** One timeline step: a dot, a rail down to the next step, and its label — with
 *  the live sub-status tucked right under the active one. */
function StepRow({ label, state, last, children }: StepRowProps): JSX.Element {
  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        <StepDot state={state} />
        {!last && (
          <span
            className={`my-1 w-px flex-1 ${state === 'done' ? 'bg-primary/30' : 'bg-neutral-200'}`}
          />
        )}
      </div>
      <div className={`min-w-0 flex-1 ${last ? '' : 'pb-4'}`}>
        <span className={labelClass(state)}>{label}</span>
        {children}
      </div>
    </li>
  )
}

/** The work actually in flight, reported by the backend (the stage's own line until
 *  the first poll lands). */
function Ticker({ stage, phase }: { stage: Stage; phase: string }): JSX.Element | null {
  const line = phase || STEPS[stage].fallback
  if (!line) return null
  return (
    <p className="mt-1 text-[12px] text-neutral-400" aria-live="polite">
      {line}…
    </p>
  )
}

function DoneCard(): JSX.Element {
  const router = useRouter()
  return (
    <div className="mt-7 flex flex-col items-center border-t border-neutral-200/70 pt-6">
      <span className="bg-primary/10 text-primary-ink grid h-12 w-12 place-items-center rounded-full">
        <Check className="h-6 w-6" />
      </span>
      <p className="text-foreground mt-4 text-[15px] font-semibold">Your GEO report is ready</p>
      <PrimaryButton
        wrapperClassName="mt-4 w-full"
        className="w-full"
        onClick={() => router.push(routes.dashboard)}
      >
        Open the dashboard
      </PrimaryButton>
    </div>
  )
}

function FailedCard(): JSX.Element {
  const router = useRouter()
  return (
    <div className="mt-7 flex flex-col items-center border-t border-neutral-200/70 pt-6 text-center">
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

function ProgressHeader({ progress, caption }: { progress: number; caption: string }): JSX.Element {
  return (
    <>
      <div className="flex items-center gap-2">
        <span className="bg-primary h-2 w-2 rounded-full" />
        <p className="text-[11px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
          SignalorAI · GEO analysis
        </p>
      </div>
      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-foreground text-[52px] leading-none font-bold tracking-tight tabular-nums">
          {progress}
          <span className="text-[26px] text-neutral-300">%</span>
        </span>
        <span className="pb-1 text-[13px] text-neutral-400">{caption}</span>
      </div>
      <div className="mt-5">
        <TickBar value={progress} ticks={44} showValue={false} />
      </div>
    </>
  )
}

function StepList({
  stage,
  phase,
  done,
}: {
  stage: Stage
  phase: string
  done: boolean
}): JSX.Element {
  const at = done ? STAGES.length : STAGES.indexOf(stage)
  return (
    <ol className="mt-7 flex flex-col border-t border-neutral-200/70 pt-5">
      {STAGES.map((key, i) => {
        const state: StepState = i < at ? 'done' : i === at ? 'active' : 'next'
        return (
          <StepRow key={key} label={STEPS[key].label} state={state} last={i === STAGES.length - 1}>
            {state === 'active' && !done && <Ticker stage={key} phase={phase} />}
          </StepRow>
        )
      })}
    </ol>
  )
}

export default function LoadingPage(): JSX.Element {
  const { progress, phase, done, failed, status } = useAnalysisProgress()
  const stage = useStage(status, progress, phase)
  const caption = failed ? 'stalled' : done ? 'complete' : 'usually done in a minute or two'

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-[#fbfaf8] px-6 py-10 font-sans">
      <div className="w-full max-w-[560px] rounded-2xl border border-black/[0.07] bg-white p-8 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_10px_30px_rgba(16,24,40,0.06)]">
        {!failed && <AnalysisStory stage={done ? 'planning' : stage} />}
        <div className={failed ? '' : 'mt-6 border-t border-neutral-200/70 pt-6'}>
          <ProgressHeader progress={progress} caption={caption} />
        </div>
        {failed ? (
          <FailedCard />
        ) : (
          <>
            <StepList stage={stage} phase={phase} done={done} />
            {done ? (
              <DoneCard />
            ) : (
              <p className="mt-6 border-t border-neutral-200/70 pt-4 text-[11.5px] text-neutral-400">
                Safe to keep this tab open — we&apos;ll take you to your report automatically.
              </p>
            )}
          </>
        )}
      </div>
    </main>
  )
}
