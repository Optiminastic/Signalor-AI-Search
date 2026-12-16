'use client'

import Link from 'next/link'
import { useState } from 'react'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { MoreSetup } from '@/features/catalyst/components/onboarding/MoreSetup'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useFirstWins } from '@/hooks/useFirstWins'
import { useMounted } from '@/hooks/useMounted'
import { useOnboardingSteps, type OnboardingStep } from '@/hooks/useOnboardingSteps'
import { Check, ChevronDown, ChevronRight, ListChecks, PartyPopper } from '@/lib/icons'

const DISMISS_KEY = 'signalor.onboarding.dismissed'
const OPEN_KEY = 'signalor.onboarding.open'
const TICKS_PER_STEP = 3

/** Read a persisted boolean flag, guarding SSR where localStorage is absent. */
function readFlag(key: string, fallback: boolean): boolean {
  if (typeof window === 'undefined') return fallback
  const value = window.localStorage.getItem(key)
  return value === null ? fallback : value === '1'
}

function StepIcon({ done }: { done: boolean }): JSX.Element {
  if (done) {
    return (
      <span className="bg-primary-strong grid h-5 w-5 shrink-0 place-items-center rounded-full text-white">
        <Check size={13} strokeWidth={3} />
      </span>
    )
  }
  return (
    <span className="h-5 w-5 shrink-0 rounded-full border-2 border-dashed border-[var(--cat-border)]" />
  )
}

function StepRow({ step, active }: { step: OnboardingStep; active: boolean }): JSX.Element {
  return (
    <Link
      href={step.href}
      className={`block rounded-md px-2 py-1.5 transition-colors ${
        active ? 'bg-[var(--cat-hover)]' : 'hover:bg-[var(--cat-hover)]'
      }`}
    >
      <div className="flex items-center gap-2">
        <StepIcon done={step.done} />
        <span
          className={`flex-1 truncate text-[12.5px] font-medium ${
            step.done ? 'text-[var(--cat-ink-3)] line-through' : 'text-[var(--cat-ink)]'
          }`}
        >
          {step.title}
        </span>
        {!step.done && <ChevronRight size={14} className="shrink-0 text-[var(--cat-ink-3)]" />}
      </div>
      {active && !step.done && (
        <div className="mt-1 pl-7">
          <p className="text-[11.5px] leading-relaxed text-[var(--cat-ink-3)]">
            {step.description}
          </p>
          <span className="bg-primary-strong mt-1.5 inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11.5px] font-semibold text-white">
            {step.cta}
            <ChevronRight size={13} strokeWidth={2.4} />
          </span>
        </div>
      )}
    </Link>
  )
}

interface Visibility {
  open: boolean
  dismissed: boolean
  toggle: () => void
  dismiss: () => void
}

/**
 * Open/dismissed state, persisted. The lazy initializers read the saved
 * preference on the client (SSR-guarded), so there's no set-state-in-effect churn.
 */
function useOnboardingVisibility(): Visibility {
  const [open, setOpen] = useState(() => readFlag(OPEN_KEY, false))
  const [dismissed, setDismissed] = useState(() => readFlag(DISMISS_KEY, false))

  const toggle = (): void => {
    const next = !open
    setOpen(next)
    localStorage.setItem(OPEN_KEY, next ? '1' : '0')
  }
  const dismiss = (): void => {
    setDismissed(true)
    localStorage.setItem(DISMISS_KEY, '1')
  }

  return { open, dismissed, toggle, dismiss }
}

function AllDone({ onDismiss }: { onDismiss: () => void }): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
      <PartyPopper size={20} className="text-primary-ink" />
      <p className="text-[12.5px] font-semibold text-[var(--cat-ink)]">You’re all set!</p>
      <button
        type="button"
        onClick={onDismiss}
        className="bg-primary-strong rounded-md px-3 py-1 text-[12px] font-semibold text-white"
      >
        Dismiss
      </button>
    </div>
  )
}

interface DockProps {
  title: string
  steps: OnboardingStep[]
  more: OnboardingStep[]
  completed: number
  total: number
  allDone: boolean
  open: boolean
  onToggle: () => void
  onDismiss: () => void
}

interface DockHeaderProps {
  title: string
  completed: number
  total: number
  open: boolean
  onToggle: () => void
}

function DockHeader({ title, completed, total, open, onToggle }: DockHeaderProps): JSX.Element {
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className="flex w-full items-center gap-2 px-2.5 py-2 text-left text-[13px] font-semibold text-[var(--cat-ink)]"
    >
      <span className="text-primary-ink grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#e04a3d]/10">
        <ListChecks size={14} />
      </span>
      <span className="flex-1 truncate">{title}</span>
      <span className="rounded-full bg-[var(--cat-hover)] px-2 py-0.5 text-[11px] text-[var(--cat-ink-2)] tabular-nums">
        {completed}/{total}
      </span>
      <ChevronDown
        size={14}
        className={`shrink-0 text-[var(--cat-ink-3)] transition-transform ${open ? 'rotate-180' : ''}`}
      />
    </button>
  )
}

function StepList({ steps }: { steps: OnboardingStep[] }): JSX.Element {
  const activeId = steps.find(s => !s.done)?.id
  return (
    <div className="max-h-[40vh] space-y-0.5 overflow-y-auto border-t border-[var(--cat-card-border)] p-1.5">
      {steps.map(s => (
        <StepRow key={s.id} step={s} active={s.id === activeId} />
      ))}
    </div>
  )
}

/** The checklist, docked in the sidebar: a header row that opens the steps right beneath it. */
function ExpandedDock({
  title,
  steps,
  more,
  completed,
  total,
  allDone,
  open,
  onToggle,
  onDismiss,
}: DockProps): JSX.Element {
  return (
    <div className="mb-2 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <DockHeader
        title={title}
        completed={completed}
        total={total}
        open={open}
        onToggle={onToggle}
      />
      <div className="px-3 pb-2.5">
        <TickBar
          value={(completed / total) * 100}
          ticks={total * TICKS_PER_STEP}
          showValue={false}
        />
      </div>
      {open && (allDone ? <AllDone onDismiss={onDismiss} /> : <StepList steps={steps} />)}
      {open && more.length > 0 && <MoreSetup steps={more} />}
    </div>
  )
}

/** On the narrow rail there is no room for a list: one button to the next step, with the count. */
function RailDock({
  title,
  steps,
  completed,
  total,
}: Omit<DockProps, 'more' | 'open' | 'onToggle' | 'onDismiss' | 'allDone'>): JSX.Element {
  const next = steps.find(s => !s.done)
  return (
    <Link
      href={next?.href ?? '#'}
      aria-label={`${title}, ${completed} of ${total} done`}
      title={`${title} ${completed}/${total}`}
      className="text-primary-ink relative mb-2 grid h-9 w-9 place-items-center rounded-lg bg-[#e04a3d]/10 transition-colors hover:bg-[#e04a3d]/20"
    >
      <ListChecks size={17} />
      <span className="bg-primary-strong absolute -top-1 -right-1 rounded-full px-1 text-[9.5px] leading-[14px] font-semibold text-white tabular-nums">
        {completed}/{total}
      </span>
    </Link>
  )
}

/** The "Getting started" checklist, docked in the sidebar footer so it never floats over the page. */
export function OnboardingDock({ collapsed }: { collapsed: boolean }): JSX.Element | null {
  const mounted = useMounted()
  const { orgSlug } = useActiveProject()
  const setup = useOnboardingSteps()
  const firstWins = useFirstWins()
  // While a quick win is open the dock guides through those; setup steps fold under "More setup".
  const focused = !firstWins.allDone
  const { completed, total, allDone } = focused ? { ...firstWins, allDone: false } : setup
  const steps = focused ? firstWins.wins : setup.steps
  const title = focused ? 'First 3 wins' : 'Getting started'
  const more = focused ? setup.steps : []
  const { open, dismissed, toggle, dismiss } = useOnboardingVisibility()
  if (!mounted || !orgSlug || dismissed) return null

  if (collapsed) return <RailDock title={title} steps={steps} completed={completed} total={total} />
  return (
    <ExpandedDock
      title={title}
      steps={steps}
      more={more}
      completed={completed}
      total={total}
      allDone={allDone}
      open={open}
      onToggle={toggle}
      onDismiss={dismiss}
    />
  )
}
