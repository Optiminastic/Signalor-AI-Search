'use client'

import Link from 'next/link'
import { useState } from 'react'

import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { PageFinding, PageSection } from '@/lib/api/content-sections'
import { ArrowLeft, Check, Pencil } from '@/lib/icons'

import { countStatuses, finalText, isEdited, statusOf } from './edit-choices'
import { EditRow } from './EditRow'
import { gapsLabel, sectionNumber } from './preview-map'
import { FixesStrip, type SectionApply } from './SectionCard'
import { FormatChip, ReadinessChip } from './SectionChips'
import { SectionContent } from './SectionContent'
import type { EditChoices } from './useEditChoices'

export interface SectionDetailProps {
  section: PageSection
  position: number
  applied: boolean
  onBack: () => void
  applier: SectionApply
  choices: EditChoices
  /** Opens the review of this section's accepted changes. */
  onReview: () => void
  /** An earlier scan: shown for comparison, nothing can be decided or applied. */
  readOnly: boolean
  fixing: PageFinding[]
  onMarkDone: (ids: number[]) => void
}

type View = 'diff' | 'preview'

const VIEWS = [
  { value: 'diff' as const, label: 'Diff' },
  { value: 'preview' as const, label: 'Preview' },
]

const OUTLINE =
  'inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] px-3 text-[12.5px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:opacity-50'

interface HeaderProps {
  props: SectionDetailProps
  view: View
  onView: (view: View) => void
}

function Header({ props, view, onView }: HeaderProps): JSX.Element {
  const { section, position, applied, onBack } = props
  return (
    <div className="flex flex-col gap-3 border-b border-[var(--cat-border-soft)] px-5 pt-3.5 pb-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex w-fit items-center gap-1.5 text-[12.5px] text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
      >
        <ArrowLeft size={13} /> All sections
      </button>
      <div className="flex items-center justify-between gap-3">
        <h3 className="min-w-0 truncate text-[19px] font-semibold text-[var(--cat-ink)]">
          <span className="mr-1.5 font-normal text-[var(--cat-ink-3)] tabular-nums">
            {sectionNumber(position)}
          </span>
          {section.heading}
        </h3>
        {section.edits.length > 0 && (
          <Segmented options={VIEWS} value={view} onChange={onView} label="Show the section as" />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <FormatChip label={section.format_label} />
        <span className="inline-flex h-[22px] items-center rounded-md border border-[var(--cat-border)] px-2 text-[11.5px] text-[var(--cat-ink-2)]">
          {gapsLabel(section, applied)}
        </span>
        <ReadinessChip section={section} applied={applied} />
      </div>
    </div>
  )
}

/** Preview: the whole section as it would read with every change not skipped in place
 * (the owner's own wording where they edited one). */
function previewSection(section: PageSection, choices: EditChoices): PageSection {
  const kept = section.edits
    .filter(e => statusOf(choices.lookup(e)) !== 'skipped')
    .map(e => {
      const choice = choices.lookup(e)
      const text = finalText(e, choice)
      const segments = isEdited(e, choice) ? [{ kind: 'text' as const, text }] : e.segments
      return { ...e, proposed: text, segments }
    })
  return { ...section, edits: kept }
}

interface BodyProps {
  props: SectionDetailProps
  view: View
  editing: boolean
}

function Body({ props, view, editing }: BodyProps): JSX.Element {
  const { section, choices, readOnly } = props
  if (section.edits.length === 0) return <SectionContent section={section} />
  if (view === 'preview') {
    return (
      <>
        <p className="px-5 pt-3 text-[12px] text-[var(--cat-ink-3)]">
          How this section reads with the changes in place. Skipped changes are left out.
        </p>
        <SectionContent section={previewSection(section, choices)} final />
      </>
    )
  }
  return (
    <div className="divide-y divide-[var(--cat-border-soft)] px-5">
      {section.edits.map(e => (
        <EditRow
          key={e.block}
          section={section}
          edit={e}
          choices={choices}
          editing={editing}
          readOnly={readOnly}
        />
      ))}
      {section.guardrail && (
        <p className="py-3 text-[12px] text-[var(--cat-ink-3)]">
          <span className="font-medium text-[var(--cat-ink-2)]">Keeps the format:</span>{' '}
          {section.guardrail}
        </p>
      )}
    </div>
  )
}

function StatusLine({ props }: { props: SectionDetailProps }): JSX.Element {
  const c = countStatuses(props.section, props.choices.lookup)
  const parts = [
    c.waiting ? `${c.waiting} waiting for you` : '',
    c.accepted ? `${c.accepted} accepted` : '',
    c.skipped ? `${c.skipped} skipped` : '',
    c.applied ? `${c.applied} applied` : '',
  ].filter(Boolean)
  return <span className="text-[12px] text-[var(--cat-ink-3)]">{parts.join(' · ')}</span>
}

interface FooterProps {
  props: SectionDetailProps
  editing: boolean
  onEditing: () => void
}

function NotConnected(): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <p className="w-full text-[12px] text-[var(--cat-ink-3)]">
      Your site isn&apos;t connected, so changes can&apos;t be applied yet.{' '}
      <Link href={brandPath('integrations')} className="font-medium text-[#c53f34] hover:underline">
        Connect WordPress, Shopify or GitHub
      </Link>
    </p>
  )
}

function Footer({ props, editing, onEditing }: FooterProps): JSX.Element {
  const { section, applier, choices, onReview } = props
  const accepted = countStatuses(section, choices.lookup).accepted
  const ready = applier.mode !== 'none' && accepted > 0
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-[var(--cat-border-soft)] px-5 py-3">
      <button type="button" className={OUTLINE} onClick={onEditing} aria-pressed={editing}>
        {editing ? <Check size={13} /> : <Pencil size={13} />}{' '}
        {editing ? 'Done editing' : 'Edit copy'}
      </button>
      <span className="ml-auto">
        <StatusLine props={props} />
      </span>
      <PrimaryButton
        icon={Check}
        onClick={onReview}
        disabled={!ready}
        className={ready ? undefined : 'cursor-not-allowed opacity-45 saturate-50'}
        title={accepted === 0 ? 'Accept at least one change first' : undefined}
      >
        {accepted > 0 ? `Review & apply ${accepted}` : 'Review & apply'}
      </PrimaryButton>
      {applier.mode === 'none' && <NotConnected />}
    </div>
  )
}

/** Right column, second view: one section's changes to accept, skip, edit and apply. */
export function SectionDetail(props: SectionDetailProps): JSX.Element {
  const { section, applied, fixing, onMarkDone, readOnly } = props
  const [view, setView] = useState<View>('diff')
  const [editing, setEditing] = useState(false)
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <Header props={props} view={view} onView={setView} />
      {readOnly && (
        <p className="border-b border-[var(--cat-border-soft)] bg-[var(--cat-hover)] px-5 py-2 text-[12px] text-[var(--cat-ink-2)]">
          Earlier scan, for comparison. Switch to the latest scan to accept or apply changes.
        </p>
      )}
      {!readOnly && !applied && fixing.length > 0 && (
        <FixesStrip fixing={fixing} onMarkDone={onMarkDone} />
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Body props={props} view={view} editing={editing} />
      </div>
      {!readOnly && section.edits.length > 0 && (
        <Footer props={props} editing={editing} onEditing={() => setEditing(e => !e)} />
      )}
    </div>
  )
}
