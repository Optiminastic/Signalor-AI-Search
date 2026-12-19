import type { PageSection } from '@/lib/api/content-sections'

import { READINESS_LABEL, readinessOf, type Readiness } from './preview-map'

const TONE: Record<Readiness, string> = {
  low: 'bg-[#e04a3d]/10 text-[#b5382d] dark:text-[#f19a90]',
  review: 'bg-[#d97706]/12 text-[#92400e] dark:text-[#fbbf24]',
  ready: 'bg-[#1e8a5c]/10 text-[#17704a] dark:text-[#6ee7b7]',
  applied: 'bg-[#1e8a5c]/10 text-[#17704a] dark:text-[#6ee7b7]',
}

const DOT: Record<Readiness, string> = {
  low: 'bg-[#e04a3d]',
  review: 'bg-[#d97706]',
  ready: 'bg-[#1e8a5c]',
  applied: 'bg-[#1e8a5c]',
}

interface ReadinessChipProps {
  section: PageSection
  applied: boolean
}

/** "● Low readiness" / "● Needs review" / "● Ready" / "● Applied". */
export function ReadinessChip({ section, applied }: ReadinessChipProps): JSX.Element {
  const r = readinessOf(section, applied)
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1.5 rounded-md px-2 text-[11.5px] font-medium ${TONE[r]}`}
    >
      <span className={`size-1.5 rounded-full ${DOT[r]}`} aria-hidden />
      {READINESS_LABEL[r]}
    </span>
  )
}

/** The section's layout ("2-col", "Table", "List") in a quiet mono chip. */
export function FormatChip({ label }: { label: string }): JSX.Element {
  return (
    <span className="inline-flex h-[22px] items-center rounded-md border border-[var(--cat-border)] px-1.5 font-mono text-[11px] text-[var(--cat-ink-2)]">
      {label}
    </span>
  )
}
