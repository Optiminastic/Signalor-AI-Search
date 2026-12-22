import type { PageSection } from '@/lib/api/content-sections'

/**
 * Finds each scanned section on the page preview, so it can be outlined, labelled and
 * scrolled to. Pure DOM work on the preview's own document: no React, no network.
 */

export type Readiness = 'low' | 'review' | 'ready' | 'applied'

export const READINESS_LABEL: Record<Readiness, string> = {
  low: 'Low readiness',
  review: 'Needs review',
  ready: 'Ready',
  applied: 'Applied',
}

/**
 * How ready a section is for AI answers: the share of its target phrases (topic phrases
 * from the buyer questions, and places) it already covers. A section with no rewrite is
 * rated on its coverage too, so "Ready" only ever means the phrases are there.
 */
export function readinessOf(section: PageSection, applied: boolean): Readiness {
  if (applied) return 'applied'
  if (section.targets_total === 0) return 'ready'
  const share = section.targets_present / section.targets_total
  if (share < 0.5) return 'low'
  return share < 1 ? 'review' : 'ready'
}

/** True when the section misses target phrases but the agent found no safe rewrite. */
export function noSafeRewrite(section: PageSection): boolean {
  return section.edits.length === 0 && section.targets_present < section.targets_total
}

/** "3 copy gaps" / "1 copy gap" / "No gaps": one per rewritten block. */
export function gapsLabel(section: PageSection, applied: boolean): string {
  const n = applied ? 0 : section.edits.length
  if (n === 0) return !applied && noSafeRewrite(section) ? 'No safe rewrite' : 'No gaps'
  return `${n} copy ${n === 1 ? 'gap' : 'gaps'}`
}

/** "01", "02": the number shown on the preview and in the list. */
export function sectionNumber(position: number): string {
  return String(position + 1).padStart(2, '0')
}

function norm(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
}

const MIN_MATCH = 12

/** True when an element's text is this block's text (or starts with it, for long blocks). */
function matches(el: Element, want: string): boolean {
  const have = norm(el.textContent)
  if (!have || !want) return false
  if (have === want) return true
  return (
    want.length >= MIN_MATCH &&
    have.length <= want.length * 1.6 &&
    have.startsWith(want.slice(0, 80))
  )
}

/** The first element on the page that carries one of the section's blocks. */
function anchorOf(doc: Document, section: PageSection, taken: Set<Element>): Element | null {
  for (const block of section.blocks.slice(0, 4)) {
    const want = norm(block.text)
    if (want.length < 3) continue
    const tag = block.tag.toLowerCase()
    const candidates = doc.body.querySelectorAll(tag === 'summary' || tag === 'li' ? tag : `${tag}`)
    for (const el of Array.from(candidates)) {
      if (!taken.has(el) && matches(el, want)) return el
    }
  }
  return null
}

const STOP = new Set(['BODY', 'HTML', 'MAIN'])

/**
 * The widest element around a section's anchor that holds no other section's anchor:
 * the section's own block on the page.
 */
function rootOf(anchor: Element, others: Element[]): Element {
  let root = anchor
  let parent = root.parentElement
  while (parent && !STOP.has(parent.tagName) && !others.some(o => parent?.contains(o))) {
    root = parent
    parent = root.parentElement
  }
  return root
}

/** Section index → its element on the preview, for every section that could be found. */
export function locateSections(doc: Document, sections: PageSection[]): Map<number, Element> {
  const anchors = new Map<number, Element>()
  const taken = new Set<Element>()
  for (const s of sections) {
    const el = anchorOf(doc, s, taken)
    if (el) {
      anchors.set(s.index, el)
      taken.add(el)
    }
  }
  const roots = new Map<number, Element>()
  for (const [index, anchor] of anchors) {
    const others = [...anchors].filter(([i]) => i !== index).map(([, el]) => el)
    roots.set(index, rootOf(anchor, others))
  }
  return roots
}
