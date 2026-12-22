'use client'

interface PlanSwitchProps {
  label: string
  on: boolean
  onChange: (on: boolean) => void
}

/** A labelled on/off switch (Show statistics, Include Local SEO Pack). */
export function PlanSwitch({ label, on, onChange }: PlanSwitchProps): JSX.Element {
  return (
    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--cat-ink)]">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-[#e04a3d]' : 'bg-[var(--cat-control-border)]'}`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`}
        />
      </button>
    </span>
  )
}
