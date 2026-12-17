import type { ReactNode } from 'react'

import type { PageFinding, PageSection } from '@/lib/api/content-sections'

import { hasGap } from './section-math'

interface SectionListProps {
  sections: PageSection[]
  applied: ReadonlySet<number>
  selected: number
  onSelect: (index: number) => void
  pageLabel: string
  /** The open actions among a section's fixes. */
  actionsOf: (section: PageSection) => PageFinding[]
  /** Rows after the sections: actions no section fixes. */
  footer?: ReactNode
}

interface SectionRowProps {
  section: PageSection
  applied: boolean
  selected: boolean
  onSelect: () => void
  actions: PageFinding[]
}

function ActionTag(): JSX.Element {
  return (
    <span className="rounded bg-[#4f46e5]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#4f46e5] dark:text-[#a5b4fc]">
      Action
    </span>
  )
}

function Badge({ gap, done }: { gap: boolean; done: boolean }): JSX.Element | null {
  if (gap) {
    return (
      <span className="rounded bg-[#e04a3d]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#c53f34]">
        Gap
      </span>
    )
  }
  if (!done) return null
  return (
    <span className="rounded bg-[#1e8a5c]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#1e8a5c]">
      Done
    </span>
  )
}

function ActionLines({ actions }: { actions: PageFinding[] }): JSX.Element {
  return (
    <>
      {actions.map(a => (
        <span key={a.action_id} className="mt-1 block text-[12px] text-[var(--cat-ink-2)]">
          <span className="font-semibold text-[#4f46e5] dark:text-[#a5b4fc]">Action:</span>{' '}
          {a.title}
        </span>
      ))}
    </>
  )
}

function SectionRow({
  section,
  applied,
  selected,
  onSelect,
  actions,
}: SectionRowProps): JSX.Element {
  const open = applied ? [] : actions
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`w-full px-4 py-3 text-left transition-colors ${
        selected ? 'bg-[#e04a3d]/5 shadow-[inset_0_0_0_2px_#e04a3d]' : 'hover:bg-[var(--cat-hover)]'
      }`}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="text-[13px] font-semibold text-[var(--cat-ink)]">
          {section.code} · {section.heading}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {open.length > 0 && <ActionTag />}
          <Badge gap={hasGap(section, applied)} done={applied} />
        </span>
      </span>
      <span className="mt-0.5 block font-mono text-[11px] text-[#4f46e5] dark:text-[#a5b4fc]">
        Format: {section.format_label}
      </span>
      {section.gap && !applied && (
        <span className="mt-1 block text-[12px] text-[var(--cat-ink-2)]">{section.gap}</span>
      )}
      <ActionLines actions={open} />
    </button>
  )
}

/** Left column: the page's sections in order, with format and what each is missing. */
export function SectionList(props: SectionListProps): JSX.Element {
  const { sections, applied, selected, onSelect, pageLabel, actionsOf, footer } = props
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--cat-border-soft)] bg-[var(--cat-hover)] px-3.5 py-2">
        <span className="truncate font-mono text-[11px] text-[var(--cat-ink-3)]">{pageLabel}</span>
        <span className="rounded bg-[var(--cat-ink)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--cat-card)]">
          Live page
        </span>
      </div>
      <ul className="max-h-[620px] divide-y divide-[var(--cat-border-soft)] overflow-y-auto">
        {sections.map(s => (
          <li key={s.index}>
            <SectionRow
              section={s}
              applied={applied.has(s.index)}
              selected={s.index === selected}
              onSelect={() => onSelect(s.index)}
              actions={actionsOf(s)}
            />
          </li>
        ))}
        {footer}
      </ul>
    </div>
  )
}
