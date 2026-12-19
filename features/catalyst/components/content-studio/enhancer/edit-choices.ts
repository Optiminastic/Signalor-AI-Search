import type { TextLink } from '@/features/site/lib/api/content-optimisation'
import type { PageSection, PageSectionAudit, SectionEdit } from '@/lib/api/content-sections'
import type { EditChoice } from '@/stores/useEnhancerChoicesStore'

/**
 * What the owner decided about each rewrite, and what that means: which changes go on
 * the site (only accepted ones), where each one sits on the page and what it adds.
 * Pure: no React, no store.
 */

export type EditStatus = 'waiting' | 'accepted' | 'skipped' | 'applied'

export interface ChoiceScope {
  slug: string
  url: string
}

export type ChoiceLookup = (edit: SectionEdit) => EditChoice

/** A change ready to apply: the block's current text and the text that replaces it. */
export interface PlannedChange {
  key: string
  section: PageSection
  edit: SectionEdit
  where: string
  kinds: string[]
  /** Accepted internal links whose anchor words are still in the text to apply. */
  links: TextLink[]
  current: string
  next: string
}

/** Short and stable: the same suggestion after a rescan maps to the same key. */
function hash(text: string): string {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

export function editKey({ slug, url }: ChoiceScope, edit: SectionEdit): string {
  return `${slug}|${url}|${hash(edit.current)}|${hash(edit.proposed)}`
}

export function statusOf(choice: EditChoice): EditStatus {
  if (choice.appliedAt) return 'applied'
  if (choice.decision === 'accept') return 'accepted'
  if (choice.decision === 'skip') return 'skipped'
  return 'waiting'
}

export const STATUS_LABEL: Record<EditStatus, string> = {
  waiting: 'Waiting for you',
  accepted: 'Accepted',
  skipped: 'Skipped',
  applied: 'Applied',
}

/** The owner's edit if they made one, else the agent's rewrite. */
export function finalText(edit: SectionEdit, choice: EditChoice): string {
  const own = choice.text?.trim()
  return own ? own : edit.proposed
}

export function isEdited(edit: SectionEdit, choice: EditChoice): boolean {
  return finalText(edit, choice).trim() !== edit.proposed.trim()
}

const BLOCK_LABEL: Record<string, string> = {
  h1: 'Headline',
  h2: 'Heading',
  h3: 'Subheading',
  h4: 'Subheading',
  li: 'List item',
  summary: 'Question',
  dt: 'Question',
  dd: 'Answer',
  th: 'Table heading',
  td: 'Table cell',
}

export function blockLabel(tag: string): string {
  return BLOCK_LABEL[tag] ?? 'Paragraph'
}

/** "List item 6 of 12" / "Headline": where the change sits inside its section. */
export function whereInSection(section: PageSection, edit: SectionEdit): string {
  const block = section.blocks.find(b => b.index === edit.block)
  const tag = block?.tag ?? 'p'
  const same = section.blocks.filter(b => b.tag === tag)
  const label = blockLabel(tag)
  if (same.length < 2) return label
  return `${label} ${same.findIndex(b => b.index === edit.block) + 1} of ${same.length}`
}

/** What a change does, in words: the keywords, local terms and links it adds. */
export function changeKinds(edit: SectionEdit, choice: EditChoice): string[] {
  if (isEdited(edit, choice)) return ['Your own wording replaces the text']
  const kinds = edit.segments.flatMap(s => {
    if (s.kind === 'primary') return [`Adds keyword "${s.text}"`]
    if (s.kind === 'local') return [`Adds local term "${s.text}"`]
    if (s.kind === 'link') return [`Adds a link on "${s.text}" to ${s.path || 'another page'}`]
    return []
  })
  return kinds.length ? kinds : ['Rewords the text']
}

/** The edit's suggested links that still fit the text going on the site. */
export function linksIn(edit: SectionEdit, next: string): TextLink[] {
  return edit.segments
    .filter(s => s.kind === 'link' && s.path && next.includes(s.text))
    .map(s => ({ text: s.text, path: s.path ?? '' }))
}

interface PlanOptions {
  sections: PageSection[]
  lookup: ChoiceLookup
  scope: ChoiceScope
}

/** Every accepted change not yet applied, in page order. Nothing else goes on the site. */
export function plannedChanges({ sections, lookup, scope }: PlanOptions): PlannedChange[] {
  return sections.flatMap(section =>
    section.edits
      .filter(edit => statusOf(lookup(edit)) === 'accepted')
      .map(edit => ({
        key: editKey(scope, edit),
        section,
        edit,
        where: `${section.heading} · ${whereInSection(section, edit)}`,
        kinds: changeKinds(edit, lookup(edit)),
        current: edit.current,
        next: finalText(edit, lookup(edit)),
        links: linksIn(edit, finalText(edit, lookup(edit))),
      })),
  )
}

/** How many of a section's rewrites are in each state. */
export function countStatuses(
  section: PageSection,
  lookup: ChoiceLookup,
): Record<EditStatus, number> {
  const counts: Record<EditStatus, number> = { waiting: 0, accepted: 0, skipped: 0, applied: 0 }
  for (const edit of section.edits) counts[statusOf(lookup(edit))] += 1
  return counts
}

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

/** One row per rewrite, with the owner's decision and the text that would go on the site. */
export function choicesCsv(audit: PageSectionAudit, lookup: ChoiceLookup): string {
  const header = [
    'Page',
    'Section',
    'Where',
    'Your decision',
    'Current text',
    'Text to apply',
    'Edited by you',
    'What it adds',
  ]
  const rows = audit.sections.flatMap(s =>
    s.edits.map(e => {
      const choice = lookup(e)
      return [
        audit.url,
        `${s.code} ${s.heading}`,
        whereInSection(s, e),
        STATUS_LABEL[statusOf(choice)],
        e.current,
        statusOf(choice) === 'skipped' ? '' : finalText(e, choice),
        isEdited(e, choice) ? 'Yes' : 'No',
        changeKinds(e, choice).join('; '),
      ]
    }),
  )
  return [header, ...rows].map(r => r.map(csvCell).join(',')).join('\n')
}
