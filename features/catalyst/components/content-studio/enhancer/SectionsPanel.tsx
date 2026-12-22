import type { ReactNode } from 'react'

import type { PageFinding, PageSection } from '@/lib/api/content-sections'
import { ChevronRight } from '@/lib/icons'

import { sectionNumber } from './preview-map'
import { FormatChip, ReadinessChip } from './SectionChips'

interface SectionsPanelProps {
  sections: PageSection[]
  applied: ReadonlySet<number>
  selected: number | null
  onOpen: (index: number) => void
  actionsOf: (section: PageSection) => PageFinding[]
  /** Score, export and Apply all, in the panel's header. */
  tools: ReactNode
  /** Latest / previous scan switch, when there is an earlier scan. */
  scans?: ReactNode
  /** The row's right-hand note: gaps, or how many changes wait for a decision. */
  noteOf: (section: PageSection, applied: boolean) => string
  /** Rows after the sections: actions no section fixes. */
  footer?: ReactNode
}

interface RowProps {
  section: PageSection
  position: number
  applied: boolean
  selected: boolean
  actions: number
  note: string
  onOpen: () => void
}

type RowBodyProps = Pick<RowProps, 'section' | 'applied' | 'actions'>

function RowBody({ section, applied, actions }: RowBodyProps): JSX.Element {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
      <span className="truncate text-[14px] font-medium text-[var(--cat-ink)]">
        {section.heading}
      </span>
      <span className="flex flex-wrap items-center gap-1.5">
        <FormatChip label={section.format_label} />
        <ReadinessChip section={section} applied={applied} />
        {actions > 0 && !applied && (
          <span className="text-[11.5px] font-medium text-[#4f46e5] dark:text-[#a5b4fc]">
            Fixes {actions} {actions === 1 ? 'action' : 'actions'}
          </span>
        )}
      </span>
    </span>
  )
}

function Row({
  section,
  position,
  applied,
  selected,
  actions,
  note,
  onOpen,
}: RowProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-current={selected || undefined}
      className={`group flex w-full items-center gap-3 border-l-[3px] px-4 py-3 text-left transition-colors ${
        selected
          ? 'border-l-[#e04a3d] bg-[var(--cat-hover)]'
          : 'border-l-transparent hover:bg-[var(--cat-hover)]'
      }`}
    >
      <span className="w-6 shrink-0 font-mono text-[13px] text-[var(--cat-ink-3)] tabular-nums">
        {sectionNumber(position)}
      </span>
      <RowBody section={section} applied={applied} actions={actions} />
      <span className="shrink-0 text-right text-[12.5px] text-[var(--cat-ink-3)]">{note}</span>
      <ChevronRight
        size={15}
        className="shrink-0 text-[var(--cat-ink-3)] transition-transform group-hover:translate-x-0.5"
      />
    </button>
  )
}

/** Right column, first view: every section found on the page, in page order. */
export function SectionsPanel(props: SectionsPanelProps): JSX.Element {
  const { sections, applied, selected, onOpen, actionsOf, tools, scans, noteOf, footer } = props
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cat-border-soft)] px-4 py-3">
        <h3 className="text-[15px] font-semibold text-[var(--cat-ink)]">
          Sections &amp; Structure
        </h3>
        <span className="rounded-md border border-[var(--cat-border)] px-2 py-0.5 text-[11.5px] text-[var(--cat-ink-3)]">
          {sections.length} detected
        </span>
      </div>
      {scans && <div className="border-b border-[var(--cat-border-soft)] px-4 py-2.5">{scans}</div>}
      <div className="border-b border-[var(--cat-border-soft)] px-4 py-2.5">{tools}</div>
      <ul className="min-h-0 flex-1 divide-y divide-[var(--cat-border-soft)] overflow-y-auto">
        {sections.map((s, position) => (
          <li key={s.index}>
            <Row
              section={s}
              position={position}
              applied={applied.has(s.index)}
              selected={s.index === selected}
              actions={actionsOf(s).length}
              note={noteOf(s, applied.has(s.index))}
              onOpen={() => onOpen(s.index)}
            />
          </li>
        ))}
        {footer}
      </ul>
    </div>
  )
}
