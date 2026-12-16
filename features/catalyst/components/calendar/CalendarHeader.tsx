'use client'

import { dateBadge, type CalendarMode } from '@/features/catalyst/calendar/calendar-view-model'
import { Calendar, CalendarRange, ChevronLeft, ChevronRight, List } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

const MODES: { value: CalendarMode; label: string; icon: LucideIcon }[] = [
  { value: 'month', label: 'Month', icon: Calendar },
  { value: 'week', label: 'Week', icon: CalendarRange },
  { value: 'list', label: 'List', icon: List },
]

const FOCUS = 'focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

/** Today's date as a tinted tile; pressing it brings the calendar back to today. */
function DateBadge({ today, onToday }: { today: string; onToday?: () => void }): JSX.Element {
  const { month, day } = dateBadge(today)
  return (
    <button
      type="button"
      onClick={onToday}
      disabled={!onToday}
      title="Go to today"
      aria-label={`Today, ${day} ${month}. Go to today`}
      className={`flex size-[60px] shrink-0 flex-col items-center justify-center rounded-2xl bg-[#e04a3d]/10 text-[#e04a3d] transition-colors enabled:hover:bg-[#e04a3d]/15 disabled:cursor-default ${FOCUS}`}
    >
      <span className="text-[13px] leading-none font-medium">{month}</span>
      <span className="mt-1 text-[24px] leading-none font-semibold tabular-nums">{day}</span>
    </button>
  )
}

interface StepperProps {
  onStep: (step: 1 | -1) => void
  canStep: (step: 1 | -1) => boolean
}

function Stepper({ onStep, canStep }: StepperProps): JSX.Element {
  const button = `grid size-7 place-items-center rounded-md text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] disabled:pointer-events-none disabled:opacity-35 ${FOCUS}`
  return (
    <span className="flex items-center gap-0.5">
      <button
        type="button"
        aria-label="Previous"
        disabled={!canStep(-1)}
        onClick={() => onStep(-1)}
        className={button}
      >
        <ChevronLeft size={16} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        aria-label="Next"
        disabled={!canStep(1)}
        onClick={() => onStep(1)}
        className={button}
      >
        <ChevronRight size={16} strokeWidth={2.2} />
      </button>
    </span>
  )
}

interface ModeToggleProps {
  mode: CalendarMode
  onMode: (mode: CalendarMode) => void
}

function ModeToggle({ mode, onMode }: ModeToggleProps): JSX.Element {
  return (
    <div
      role="radiogroup"
      aria-label="Calendar view"
      className="inline-flex rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-1"
    >
      {MODES.map(({ value, label, icon: Icon }) => {
        const on = value === mode
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onMode(value)}
            className={`inline-flex h-8 items-center gap-2 rounded-lg px-3.5 text-[13px] font-medium transition-colors ${FOCUS} ${
              on
                ? 'bg-[#e04a3d]/10 text-[#e04a3d]'
                : 'text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'
            }`}
          >
            <Icon size={15} strokeWidth={2} aria-hidden />
            {label}
          </button>
        )
      })}
    </div>
  )
}

interface CalendarHeaderProps {
  today: string
  title: string
  /** Absent while there is no plan: the header then shows only the date and title. */
  controls?: ModeToggleProps &
    StepperProps & {
      onToday: () => void
    }
}

/** Today's date, the period on screen with its arrows, and the Month / Week / List switch. */
export function CalendarHeader({ today, title, controls }: CalendarHeaderProps): JSX.Element {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        <DateBadge today={today} onToday={controls?.onToday} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-[24px] font-semibold tracking-tight text-[var(--cat-ink)]">
              {title}
            </h1>
            {controls && <Stepper onStep={controls.onStep} canStep={controls.canStep} />}
          </div>
          <p className="mt-0.5 text-[14px] text-[var(--cat-ink-3)]">Plan. Execute. Grow.</p>
        </div>
      </div>
      {controls && <ModeToggle mode={controls.mode} onMode={controls.onMode} />}
    </header>
  )
}
