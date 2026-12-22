import type { PageSection, SectionEdit } from '@/lib/api/content-sections'
import type { EditChoice } from '@/stores/useEnhancerChoicesStore'

import { isEdited } from './edit-choices'

function quoted(items: string[]): string {
  return items.map(t => `"${t}"`).join(', ')
}

/** Why the line should change: the scan's own reason, else the section's gap (older scans). */
export function reasonFor(edit: SectionEdit, section: PageSection): string {
  return edit.why?.trim() || section.gap.trim()
}

/** What the change does for the page, from what it adds. Plain claims, no promised numbers. */
export function impactOf(edit: SectionEdit, choice: EditChoice): string[] {
  if (isEdited(edit, choice)) {
    return ['Your own wording goes on the page. Keep the buyer phrases in it to keep the benefit.']
  }
  const of = (kind: string): string[] => edit.segments.filter(s => s.kind === kind).map(s => s.text)
  const phrases = of('primary')
  const places = of('local')
  const links = edit.segments.filter(s => s.kind === 'link')
  const out: string[] = []
  if (phrases.length) {
    out.push(
      `Uses the words buyers ask with (${quoted(phrases)}), so AI answers to those questions can match and quote this page.`,
    )
  }
  if (places.length) {
    out.push(
      `Names ${quoted(places)}, so AI answers to local questions ("in ${places[0]}", "near me") can include you.`,
    )
  }
  for (const link of links) {
    out.push(
      `Links "${link.text}" to ${link.path || 'another page'}, so visitors and AI crawlers reach that page.`,
    )
  }
  return out.length ? out : ['Clearer wording for the same point; no new terms.']
}
