'use client'

import { useState } from 'react'

import type { PageFinding, PageSection } from '@/lib/api/content-sections'
import { Loader2, Zap } from '@/lib/icons'

import { ApplyReview } from './ApplyReview'
import { AuditActions } from './AuditActions'
import { LeftoverActions } from './LeftoverActions'
import { PagePreview } from './PagePreview'
import { sectionNumber } from './preview-map'
import { ReferenceIdeas } from './ReferenceIdeas'
import { ScanPrompt } from './ScanPrompt'
import { ScanSwitch } from './ScanSwitch'
import type { SectionApply } from './SectionCard'
import { SectionDetail } from './SectionDetail'
import { SectionsPanel } from './SectionsPanel'
import type { PageFindingsState } from './usePageFindings'
import type { PageSectionsState } from './usePageSections'
import { useWorkspace, type Workspace } from './useWorkspace'

export interface EnhancerWorkspaceProps {
  slug: string | undefined
  email: string | undefined
  state: PageSectionsState
  applier: SectionApply
  findings: PageFindingsState
}

interface Focus {
  selected: number | null
  open: boolean
}

interface PanelProps {
  props: EnhancerWorkspaceProps
  ws: Workspace
  focus: Focus
  setFocus: (focus: Focus) => void
}

interface InspectingProps {
  section: PageSection
  position: number
  onOpen: () => void
}

/** The pill on the preview: which section is in focus, and a way into its changes. */
function Inspecting({ section, position, onOpen }: InspectingProps): JSX.Element {
  const n = section.edits.length
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
      <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 py-1.5 text-[12.5px] text-[var(--cat-ink-2)] shadow-[0_6px_20px_rgba(0,0,0,0.08)]">
        <Zap size={13} className="text-[#e04a3d]" />
        <span className="font-medium text-[var(--cat-ink)]">
          Inspecting {sectionNumber(position)} {section.heading}
        </span>
        <span aria-hidden>·</span>
        <span>
          {n} {n === 1 ? 'recommendation' : 'recommendations'}
        </span>
        {n > 0 && (
          <>
            <span aria-hidden>·</span>
            <button
              type="button"
              onClick={onOpen}
              className="font-medium text-[#c53f34] hover:underline"
            >
              View diff
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function actionsGetter(findings: PageFindingsState): (s: PageSection) => PageFinding[] {
  return s => (s.edits.length > 0 ? findings.openOf(s.fixes) : [])
}

function Detail({ props, ws, focus, setFocus }: PanelProps): JSX.Element | null {
  const sections = ws.audit?.sections ?? []
  const position = sections.findIndex(s => s.index === focus.selected)
  const current = sections[position]
  if (!current) return null
  return (
    <SectionDetail
      key={`${ws.scanView}-${current.index}`}
      section={current}
      position={position}
      applied={ws.applied.has(current.index)}
      onBack={() => setFocus({ ...focus, open: false })}
      applier={props.applier}
      choices={ws.choices}
      onReview={() => ws.openReview([current])}
      readOnly={ws.readOnly}
      fixing={actionsGetter(props.findings)(current)}
      onMarkDone={props.findings.markDone}
    />
  )
}

function PanelLoading(): JSX.Element {
  return (
    <div className="flex flex-1 items-center justify-center rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <Loader2 className="size-5 animate-spin text-[var(--cat-ink-3)]" />
    </div>
  )
}

function previousNote(section: PageSection, applied: boolean): string {
  return applied ? 'Applied' : `${section.edits.length} suggested`
}

/** Under the sections: Actions no rewrite fixed, then ideas from the pages AI cites. */
function ListFooter({ props, ws }: Pick<PanelProps, 'props' | 'ws'>): JSX.Element | null {
  const { findings } = props
  if (!ws.audit) return null
  return (
    <>
      {!ws.readOnly && (
        <LeftoverActions
          audit={ws.audit}
          findings={findings.findings}
          onMarkDone={findings.markDone}
        />
      )}
      <ReferenceIdeas references={ws.audit.references} />
    </>
  )
}

/** The list of sections, with the scan switch, score, export and review buttons. */
function SectionsList({ props, ws, focus, setFocus }: PanelProps): JSX.Element | null {
  const { state, applier, findings } = props
  const audit = ws.audit
  if (!audit || !state.audit) return null
  const tools = (
    <AuditActions
      audit={audit}
      applied={ws.applied}
      lookup={ws.choices.lookup}
      accepted={ws.readOnly ? 0 : ws.acceptedCount}
      canApply={applier.mode !== 'none' && !ws.readOnly}
      onReviewAll={() => ws.openReview(audit.sections)}
    />
  )
  const scans = state.audit.previous ? (
    <ScanSwitch latest={state.audit} view={ws.scanView} onView={ws.setScanView} />
  ) : undefined
  return (
    <SectionsPanel
      sections={audit.sections}
      applied={ws.applied}
      selected={focus.selected}
      onOpen={i => setFocus({ selected: i, open: true })}
      actionsOf={actionsGetter(findings)}
      tools={tools}
      scans={scans}
      noteOf={ws.readOnly ? previousNote : ws.noteOf}
      footer={<ListFooter props={props} ws={ws} />}
    />
  )
}

function SidePanel(panel: PanelProps): JSX.Element {
  const { props, ws, focus } = panel
  const { state, findings } = props
  if (state.scanning || (!ws.audit && !state.auditLoading)) {
    return <ScanPrompt state={state} actions={findings.findings.length} />
  }
  if (!ws.audit || !state.audit) return <PanelLoading />
  if (focus.open && ws.audit.sections.some(s => s.index === focus.selected)) {
    return <Detail {...panel} />
  }
  return <SectionsList {...panel} />
}

function firstFocus(props: EnhancerWorkspaceProps): Focus {
  const { audit, fixId } = props.state
  const fixing = fixId === null ? undefined : audit?.sections.find(s => s.fixes.includes(fixId))
  return { selected: (fixing ?? audit?.sections[0])?.index ?? null, open: fixId !== null }
}

function PreviewColumn({ props, ws, focus, setFocus }: PanelProps): JSX.Element {
  const sections = ws.audit?.sections ?? []
  const position = sections.findIndex(s => s.index === focus.selected)
  return (
    <div className="relative h-[560px] min-h-0 lg:h-auto">
      <PagePreview
        slug={props.slug}
        email={props.email}
        url={props.state.url}
        sections={sections}
        applied={ws.applied}
        selected={focus.selected}
        onSelect={i => setFocus({ selected: i, open: true })}
      />
      {position >= 0 && !focus.open && (
        <Inspecting
          section={sections[position]}
          position={position}
          onOpen={() => setFocus({ ...focus, open: true })}
        />
      )}
    </div>
  )
}

/** The page preview on the left and its sections on the right, side by side. */
export function EnhancerWorkspace(props: EnhancerWorkspaceProps): JSX.Element {
  const { slug, state, applier, findings } = props
  const ws = useWorkspace({ slug, state, findings })
  const [focus, setFocus] = useState<Focus>(() => firstFocus(props))
  const panel = { props, ws, focus, setFocus }
  return (
    <div className="grid grid-cols-1 gap-4 lg:h-[calc(100vh-250px)] lg:min-h-[640px] lg:grid-cols-[minmax(0,1.2fr)_minmax(400px,1fr)]">
      <PreviewColumn {...panel} />
      <div className="flex min-h-[480px] flex-col lg:min-h-0">
        <SidePanel {...panel} />
      </div>
      {ws.review && (
        <ApplyReview
          changes={ws.review}
          page={state.url}
          applier={applier}
          onClose={ws.closeReview}
          onApplied={ws.onApplied}
        />
      )}
    </div>
  )
}
