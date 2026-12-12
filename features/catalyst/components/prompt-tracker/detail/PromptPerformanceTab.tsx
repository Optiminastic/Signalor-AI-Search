'use client'

import { PromptCitationsTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptCitationsTab'
import { PromptHistoryTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptHistoryTab'
import { PromptModelsTab } from '@/features/catalyst/components/prompt-tracker/detail/PromptModelsTab'
import type {
  CitationGroup,
  EngineStats,
  PromptRun,
} from '@/features/catalyst/prompt-detail-analytics'

function Section({ title, children }: { title: string; children: JSX.Element }): JSX.Element {
  return (
    <section>
      <h2 className="mb-2.5 text-[13px] font-semibold text-[var(--cat-ink)]">{title}</h2>
      {children}
    </section>
  )
}

interface PromptPerformanceTabProps {
  engines: EngineStats[]
  runs: PromptRun[]
  citations: CitationGroup[]
}

/** How the prompt performs: per engine, over time, and by the sources behind it. */
export function PromptPerformanceTab({
  engines,
  runs,
  citations,
}: PromptPerformanceTabProps): JSX.Element {
  return (
    <div className="space-y-8">
      <Section title="By engine">
        <PromptModelsTab engines={engines} />
      </Section>
      <Section title="Run history">
        <PromptHistoryTab runs={runs} />
      </Section>
      <Section title="Sources">
        <PromptCitationsTab groups={citations} />
      </Section>
    </div>
  )
}
