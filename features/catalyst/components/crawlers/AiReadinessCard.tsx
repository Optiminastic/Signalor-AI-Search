'use client'

import { fixText, readinessColor } from '@/features/catalyst/ai-readiness'
import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { AiBotsList } from '@/features/catalyst/components/crawlers/AiBotsList'
import { AiReadinessParts } from '@/features/catalyst/components/crawlers/AiReadinessParts'
import { useSiteAuditGeo } from '@/hooks/useSiteAuditGeo'
import type { AiReadiness } from '@/lib/api/siteAuditGeo'

interface AiReadinessCardProps {
  slug: string | undefined
}

const SECTION_TITLE =
  'mb-2 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase'

function Score({ data }: { data: AiReadiness }): JSX.Element {
  const score = data.score ?? 0
  return (
    <div className="flex items-baseline gap-2">
      <span
        className="text-[34px] leading-none font-semibold tabular-nums"
        style={{ color: readinessColor(score) }}
      >
        {data.score ?? '-'}
      </span>
      <span className="text-[13px] text-[var(--cat-ink-3)]">/ 100</span>
      {data.band && (
        <span className="ml-1 text-[12.5px] text-[var(--cat-ink-2)] capitalize">{data.band}</span>
      )}
    </div>
  )
}

function LlmsTxt({ llms }: { llms: AiReadiness['llms_txt'] }): JSX.Element {
  if (!llms.found) {
    return <p className="text-[12.5px] text-[var(--cat-ink-2)]">No llms.txt found.</p>
  }
  const warnings = llms.validation_warnings ?? []
  return (
    <p className="text-[12.5px] text-[var(--cat-ink-2)]">
      Found · {llms.sections_count ?? 0} sections · {llms.links_count ?? 0} links ·{' '}
      {llms.word_count ?? 0} words
      {warnings.length > 0 ? ` · ${warnings.length} warnings` : ''}
    </p>
  )
}

function Fixes({ items }: { items: string[] }): JSX.Element | null {
  if (items.length === 0) return null
  return (
    <ul className="flex list-disc flex-col gap-1 pl-4 text-[12.5px] text-[var(--cat-ink-2)]">
      {items.map(r => (
        <li key={r}>{fixText(r)}</li>
      ))}
    </ul>
  )
}

/** AI readiness from the Site Audit: score, its parts, each AI crawler's live fetch, llms.txt, fixes. */
export function AiReadinessCard({ slug }: AiReadinessCardProps): JSX.Element | null {
  const { data } = useSiteAuditGeo(slug)
  if (!data) return null // runs made before the Site Audit have no AI readiness
  return (
    <Card>
      <CardHead title="AI readiness" />
      <div className="grid gap-6 px-4 pb-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <Score data={data} />
          <AiReadinessParts parts={data.parts} penalty={data.penalty} />
        </section>
        <section className="flex flex-col gap-4">
          <div>
            <h4 className={SECTION_TITLE}>AI crawlers, fetched live</h4>
            <AiBotsList bots={data.bots} robots={data.robots} />
          </div>
          <div>
            <h4 className={SECTION_TITLE}>llms.txt</h4>
            <LlmsTxt llms={data.llms_txt} />
          </div>
        </section>
      </div>
      {data.recommendations.length > 0 && (
        <div className="border-t border-[var(--cat-border)] px-4 py-3">
          <h4 className={SECTION_TITLE}>Top fixes</h4>
          <Fixes items={data.recommendations} />
        </div>
      )}
    </Card>
  )
}
