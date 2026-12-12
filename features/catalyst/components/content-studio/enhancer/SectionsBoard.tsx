'use client'

import { useState } from 'react'

import type { PageSectionAudit } from '@/lib/api/content-sections'

import { SectionCard, type SectionApply } from './SectionCard'
import { SectionList } from './SectionList'
import { SegmentLegend } from './SegmentText'

interface SectionsBoardProps {
  audit: PageSectionAudit
  applied: ReadonlySet<number>
  markApplied: (index: number) => void
  applier: SectionApply
}

function BoardHeader(): JSX.Element {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 py-2.5">
      <span className="text-[13px] font-semibold text-[var(--cat-ink)]">Section copy enhancer</span>
      <SegmentLegend />
    </div>
  )
}

/** The two columns: section list on the left, section rewrites on the right. */
export function SectionsBoard({
  audit,
  applied,
  markApplied,
  applier,
}: SectionsBoardProps): JSX.Element {
  const [selected, setSelected] = useState(0)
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
        />
      </div>
      <div className="flex flex-col gap-3 xl:col-span-7">
        <BoardHeader />
        {current && (
          <SectionCard
            key={current.index}
            section={current}
            applied={applied.has(current.index)}
            onApplied={() => markApplied(current.index)}
            applier={applier}
          />
        )}
      </div>
    </div>
  )
}
