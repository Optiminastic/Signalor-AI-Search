'use client'

import { useMemo, useState } from 'react'

import type { PageSection, PageSectionAudit, SectionEdit } from '@/lib/api/content-sections'

import {
  countStatuses,
  editKey,
  plannedChanges,
  statusOf,
  type ChoiceLookup,
  type EditStatus,
  type PlannedChange,
} from './edit-choices'
import { gapsLabel } from './preview-map'
import { useEditChoices, type EditChoices } from './useEditChoices'
import type { PageFindingsState } from './usePageFindings'
import type { PageSectionsState } from './usePageSections'

export type ScanView = 'latest' | 'previous'

interface Options {
  slug: string | undefined
  state: PageSectionsState
  findings: PageFindingsState
}

export interface Workspace {
  choices: EditChoices
  scanView: ScanView
  setScanView: (view: ScanView) => void
  /** The scan on screen: the latest, or the one before it. */
  audit: PageSectionAudit | null
  readOnly: boolean
  applied: ReadonlySet<number>
  noteOf: (section: PageSection, applied: boolean) => string
  acceptedCount: number
  review: PlannedChange[] | null
  openReview: (sections: PageSection[]) => void
  closeReview: () => void
  onApplied: (keys: string[]) => void
}

function shownScan(audit: PageSectionAudit | null, view: ScanView): PageSectionAudit | null {
  if (!audit) return null
  if (view === 'previous' && audit.previous) return { ...audit.previous, previous: null }
  return audit
}

/** Sections whose every change is applied or skipped, with at least one applied. */
function doneSections(
  sections: PageSection[],
  statusFor: (edit: SectionEdit) => EditStatus,
): PageSection[] {
  return sections.filter(s => {
    const states = s.edits.map(statusFor)
    return states.includes('applied') && states.every(x => x === 'applied' || x === 'skipped')
  })
}

function noteOf(lookup: ChoiceLookup): (section: PageSection, applied: boolean) => string {
  return (section, applied) => {
    if (applied) return 'Applied'
    const c = countStatuses(section, lookup)
    if (c.waiting > 0) return `${c.waiting} waiting for you`
    if (c.accepted > 0) return `${c.accepted} accepted`
    return gapsLabel(section, applied)
  }
}

/** Everything the Page Enhancer workspace decides: which scan, choices, review and apply. */
export function useWorkspace({ slug, state, findings }: Options): Workspace {
  const scope = useMemo(() => ({ slug: slug ?? '', url: state.url }), [slug, state.url])
  const choices = useEditChoices(scope)
  const [scanView, setScanView] = useState<ScanView>('latest')
  const [review, setReview] = useState<PlannedChange[] | null>(null)
  const latest = state.scanning ? null : state.audit
  const audit = shownScan(latest, scanView)
  const sections = latest?.sections ?? []
  const statusFor = (e: SectionEdit): EditStatus => statusOf(choices.lookup(e))
  const applied = new Set([
    ...state.applied,
    ...doneSections(sections, statusFor).map(s => s.index),
  ])
  const pending = plannedChanges({ sections, lookup: choices.lookup, scope })
  const onApplied = (keys: string[]): void => {
    choices.markApplied(keys)
    const now = new Set(keys)
    const done = doneSections(sections, e =>
      now.has(editKey(scope, e)) ? 'applied' : statusFor(e),
    )
    for (const s of done) state.markApplied(s.index)
    findings.markDone(done.flatMap(s => s.fixes))
    if (review && keys.length === review.length) setReview(null)
  }
  return {
    choices,
    scanView,
    setScanView,
    audit,
    readOnly: scanView === 'previous',
    applied: scanView === 'latest' ? applied : new Set(),
    noteOf: noteOf(choices.lookup),
    acceptedCount: pending.length,
    review,
    openReview: sections => setReview(plannedChanges({ sections, lookup: choices.lookup, scope })),
    closeReview: () => setReview(null),
    onApplied,
  }
}
