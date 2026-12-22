import type { PageSection, PageSectionAudit } from '@/lib/api/content-sections'

/** A section still has a gap while it misses target phrases and has a rewrite to apply. */
export function hasGap(section: PageSection, applied: boolean): boolean {
  return !applied && section.edits.length > 0 && section.targets_present < section.targets_total
}

/**
 * Page score, 0-100: share of target phrases covered. An applied section counts as
 * fully covered, so the score rises as sections are applied.
 */
export function scoreWithApplied(audit: PageSectionAudit, applied: ReadonlySet<number>): number {
  let total = 0
  let present = 0
  for (const s of audit.sections) {
    total += s.targets_total
    present += applied.has(s.index) ? s.targets_total : s.targets_present
  }
  return total === 0 ? 100 : Math.round((100 * present) / total)
}

/** "+2 Primary · +4 Local · +2 Links", leaving out kinds with nothing added. */
export function addedSummary(section: PageSection): string {
  const { primary, local, link } = section.added
  const parts = [
    primary ? `+${primary} Primary` : '',
    local ? `+${local} Local` : '',
    link ? `+${link} Link${link === 1 ? '' : 's'}` : '',
  ].filter(Boolean)
  return parts.join(' · ')
}

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

/** One row per rewritten block: section, format, gap, current text, proposed text. */
export function sectionsCsv(audit: PageSectionAudit): string {
  const header = ['Section', 'Heading', 'Format', 'Gap', 'Current text', 'Proposed text']
  const rows = audit.sections.flatMap(s =>
    s.edits.map(e => [s.code, s.heading, s.format_label, s.gap, e.current, e.proposed]),
  )
  return [header, ...rows].map(r => r.map(csvCell).join(',')).join('\n')
}
