'use client'

interface ToggleRowProps {
  label: string
  hint: string
  on: boolean
  onChange: (on: boolean) => void
}

/** One on/off setting with a sentence saying what it does. */
export function ToggleRow({ label, hint, on, onChange }: ToggleRowProps): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--cat-border)] py-3 last:border-b-0">
      <p className="text-[12px] leading-relaxed text-[var(--cat-ink-3)]">
        <span className="block text-[13px] font-semibold text-[var(--cat-ink)]">{label}</span>
        {hint}
      </p>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative mt-0.5 h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${on ? 'bg-[#e04a3d]' : 'bg-[var(--cat-control-border)]'}`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`}
        />
      </button>
    </div>
  )
}
