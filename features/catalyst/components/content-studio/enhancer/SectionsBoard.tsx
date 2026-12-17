'use client'

import { useState } from 'react'

import type { PageFinding, PageSection, PageSectionAudit } from '@/lib/api/content-sections'

import { LeftoverActions } from './LeftoverActions'
import { SectionCard, type SectionApply } from './SectionCard'
import { SectionList } from './SectionList'
import { SegmentLegend } from './SegmentText'
import type { PageFindingsState } from './usePageFindings'

interface SectionsBoardProps {
  audit: PageSectionAudit
  applied: ReadonlySet<number>
  markApplied: (index: number) => void
  applier: SectionApply
  findings: PageFindingsState
  /** Open on the section that fixes this action (from Actions). */
  fixId: number | null
}

function BoardHeader(): JSX.Element {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 py-2.5">
      <span className="text-[13px] font-semibold text-[var(--cat-ink)]">Section copy enhancer</span>
      <SegmentLegend />
    </div>
  )
}

function Leftovers({
  audit,
  findings,
}: Pick<SectionsBoardProps, 'audit' | 'findings'>): JSX.Element {
  return (
    <LeftoverActions audit={audit} findings={findings.findings} onMarkDone={findings.markDone} />
  )
}

function firstSection(audit: PageSectionAudit, fixId: number | null): number {
  const fixing = fixId === null ? undefined : audit.sections.find(s => s.fixes.includes(fixId))
  return (fixing ?? audit.sections[0])?.index ?? 0
}

/** The two columns: section list on the left, section rewrites on the right. */
export function SectionsBoard(props: SectionsBoardProps): JSX.Element {
  const { audit, applied, markApplied, applier, findings, fixId } = props
  const [selected, setSelected] = useState(() => firstSection(audit, fixId))
  const actionsOf = (s: PageSection): PageFinding[] =>
    s.edits.length > 0 ? findings.openOf(s.fixes) : []
  const current = audit.sections.find(s => s.index === selected) ?? audit.sections[0]
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
      <div className="xl:col-span-5">
        <SectionList
          sections={audit.sections}
          applied={applied}
          selected={selected}
          onSelect={setSelected}
          pageLabel={audit.url.replace(/^https?:\/\//, '')}
          actionsOf={actionsOf}
          footer={<Leftovers audit={audit} findings={findings} />}
        />
      </div>
      <div className="flex flex-col gap-3 xl:col-span-7">
        <BoardHeader />
        {current && (
          <SectionCard
            key={current.index}
            section={current}
            applied={applied.has(current.index)}
            onApplied={() => {
              markApplied(current.index)
              findings.markDone(current.fixes)
            }}
            applier={applier}
            fixing={actionsOf(current)}
            onMarkDone={findings.markDone}
          />
        )}
      </div>
    </div>
  )
}
