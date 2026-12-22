'use client'

import Link from 'next/link'
import { useState } from 'react'

import type { OnboardingStep } from '@/hooks/useOnboardingSteps'
import { ChevronDown } from '@/lib/icons'

interface MoreSetupProps {
  steps: OnboardingStep[]
}

/** The remaining setup steps, folded away while the three quick wins are still open. */
export function MoreSetup({ steps }: MoreSetupProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const done = steps.filter(s => s.done).length
  return (
    <div className="border-t border-[var(--cat-card-border)]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] font-medium text-[var(--cat-ink-2)]"
      >
        <span className="flex-1">More setup</span>
        <span className="text-[11px] text-[var(--cat-ink-3)] tabular-nums">
          {done}/{steps.length}
        </span>
        <ChevronDown
          size={13}
          className={`text-[var(--cat-ink-3)] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <ul className="space-y-0.5 px-1.5 pb-1.5">
          {steps.map(s => (
            <li key={s.id}>
              <Link
                href={s.href}
                className={`block truncate rounded-md px-2 py-1 text-[12px] hover:bg-[var(--cat-hover)] ${
                  s.done ? 'text-[var(--cat-ink-3)] line-through' : 'text-[var(--cat-ink)]'
                }`}
              >
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
