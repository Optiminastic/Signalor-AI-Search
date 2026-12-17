'use client'

import type { StudioTab } from '@/features/catalyst/components/content-studio/studio-params'

const TABS: Array<{ id: StudioTab; step: string; title: string; hint: string }> = [
  {
    id: 'enhance',
    step: 'Tab 1',
    title: 'Page Enhancer',
    hint: 'Improve the copy on your live pages',
  },
  {
    id: 'drafts',
    step: 'Tab 2',
    title: 'New pages',
    hint: 'Uncovered prompts → agent drafts → your review',
  },
  {
    id: 'calendar',
    step: 'Tab 3',
    title: 'Calendar',
    hint: '7-day publishing plan, written ahead by the agent',
  },
]

interface StudioTabsProps {
  active: StudioTab
  onSelect: (tab: StudioTab) => void
}

export function StudioTabs({ active, onSelect }: StudioTabsProps): JSX.Element {
  return (
    <div role="tablist" aria-label="Content Studio" className="grid gap-3 sm:grid-cols-3">
      {TABS.map(t => {
        const on = t.id === active
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onSelect(t.id)}
            className={`rounded-xl border bg-[var(--cat-card)] px-4 py-3 text-left transition-colors ${
              on
                ? 'border-[#e04a3d] shadow-[0_0_0_1px_#e04a3d]'
                : 'border-[var(--cat-card-border)] hover:bg-[var(--cat-hover)]'
            }`}
          >
            <span
              className={`block text-[10px] font-semibold tracking-wider uppercase ${on ? 'text-[#c53f34]' : 'text-[var(--cat-ink-3)]'}`}
            >
              {t.step}
            </span>
            <span className="mt-0.5 block text-[13px] font-semibold text-[var(--cat-ink)]">
              {t.title}
            </span>
            <span className="block text-[12px] text-[var(--cat-ink-3)]">{t.hint}</span>
          </button>
        )
      })}
    </div>
  )
}
