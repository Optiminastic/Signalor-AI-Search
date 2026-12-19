import type { PageSection } from '@/lib/api/content-sections'

import {
  gapsLabel,
  locateSections,
  READINESS_LABEL,
  readinessOf,
  sectionNumber,
} from './preview-map'

/**
 * Draws the scanned sections onto the page preview: a dashed outline round each one
 * and a numbered label above it. The preview document has no scripts of its own;
 * everything here runs from the dashboard on the preview's DOM.
 */

const STYLE_ID = 'sig-enhancer-style'
const LAYER_ID = 'sig-enhancer-labels'
const ATTR = 'data-sig-section'
const ACTIVE = 'data-sig-active'

const CSS = `
[${ATTR}] { outline: 2px dashed rgba(224, 74, 61, 0.45) !important; outline-offset: 6px !important;
  cursor: pointer !important; scroll-margin-top: 48px; transition: outline-color 160ms ease, background-color 160ms ease; }
[${ATTR}]:hover { outline-color: rgba(224, 74, 61, 0.8) !important; }
[${ACTIVE}] { outline: 2px dashed #e04a3d !important; background-color: rgba(224, 74, 61, 0.05) !important; }
#${LAYER_ID} { position: absolute; inset: 0 auto auto 0; width: 0; height: 0; z-index: 2147483646; }
#${LAYER_ID} span { position: absolute; transform: translateY(-100%); white-space: nowrap;
  font: 600 12px/1 system-ui, -apple-system, 'Segoe UI', sans-serif; letter-spacing: 0.02em;
  color: #fff; background: #c53f34; padding: 5px 8px; border-radius: 4px 4px 0 0;
  pointer-events: none; text-transform: uppercase; opacity: 0.88; }
#${LAYER_ID} span[data-on] { background: #e04a3d; opacity: 1; }
`

export interface OverlayOptions {
  sections: PageSection[]
  applied: ReadonlySet<number>
  onSelect: (index: number) => void
}

export interface Overlay {
  /** Mark one section as the one being looked at; scroll it into view when asked. */
  setActive: (index: number | null, scroll: boolean) => void
  /** Re-place the labels (images and fonts move things after load). */
  relayout: () => void
  /** How many sections were found on the page. */
  found: number
  dispose: () => void
}

function labelText(section: PageSection, position: number, applied: boolean): string {
  const readiness = READINESS_LABEL[readinessOf(section, applied)]
  return `${sectionNumber(position)} ${section.heading} · ${gapsLabel(section, applied)} · ${readiness}`
}

function ensureStyle(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return
  const style = doc.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  doc.head.appendChild(style)
}

function ensureLayer(doc: Document): HTMLElement {
  const old = doc.getElementById(LAYER_ID)
  if (old) old.remove()
  const layer = doc.createElement('div')
  layer.id = LAYER_ID
  doc.body.appendChild(layer)
  return layer
}

function placeLabel(label: HTMLElement, root: Element): void {
  const win = root.ownerDocument.defaultView
  const rect = root.getBoundingClientRect()
  const top = rect.top + (win?.scrollY ?? 0) - 6
  label.style.top = `${Math.max(top, 18)}px`
  label.style.left = `${Math.max(rect.left + (win?.scrollX ?? 0) - 6, 4)}px`
}

/** Links on the preview would leave the page; a click picks the section instead. */
function clickHandler(onSelect: (index: number) => void): (e: MouseEvent) => void {
  return (e: MouseEvent): void => {
    const target = e.target instanceof Element ? e.target : null
    if (target?.closest('a, button, form')) e.preventDefault()
    const hit = target?.closest(`[${ATTR}]`)
    const index = Number(hit?.getAttribute(ATTR))
    if (hit && Number.isInteger(index)) onSelect(index)
  }
}

/** Outline and label every section found on the preview document. */
export function drawOverlay(
  doc: Document,
  { sections, applied, onSelect }: OverlayOptions,
): Overlay {
  ensureStyle(doc)
  const layer = ensureLayer(doc)
  const roots = locateSections(doc, sections)
  const labels = new Map<number, HTMLElement>()
  sections.forEach((s, position) => {
    const root = roots.get(s.index)
    if (!root) return
    root.setAttribute(ATTR, String(s.index))
    const label = doc.createElement('span')
    label.textContent = labelText(s, position, applied.has(s.index))
    layer.appendChild(label)
    labels.set(s.index, label)
  })
  const relayout = (): void =>
    labels.forEach((l, i) => roots.get(i) && placeLabel(l, roots.get(i) as Element))
  relayout()
  const onClick = clickHandler(onSelect)
  doc.addEventListener('click', onClick, true)
  return {
    found: roots.size,
    relayout,
    setActive: (index, scroll) => setActive({ roots, labels, index, scroll }),
    dispose: () => doc.removeEventListener('click', onClick, true),
  }
}

interface ActiveOptions {
  roots: Map<number, Element>
  labels: Map<number, HTMLElement>
  index: number | null
  scroll: boolean
}

function setActive({ roots, labels, index, scroll }: ActiveOptions): void {
  roots.forEach((root, i) => root.toggleAttribute(ACTIVE, i === index))
  labels.forEach((label, i) => label.toggleAttribute('data-on', i === index))
  const root = index === null ? undefined : roots.get(index)
  if (root && scroll) root.scrollIntoView({ block: 'start', behavior: 'smooth' })
}
