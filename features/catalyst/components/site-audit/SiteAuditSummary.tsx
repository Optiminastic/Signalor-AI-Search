'use client'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell, type StatCellProps } from '@/features/catalyst/components/StatCell'
import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'
import { severityCounts } from '@/features/catalyst/site-audit-pages'
import type { CodoseoCrawl } from '@/lib/api/siteAuditCodoseo'

interface SiteAuditSummaryProps {
  crawl: CodoseoCrawl
}

/** 0-100 health → traffic-light colour, like the other health meters. */
function healthColor(score: number): string {
  if (score >= 80) return GREEN
  if (score >= 50) return YELLOW
  return NEG
}

function healthCell(health: number | null): StatCellProps {
  return {
    label: 'Health score',
    help: 'CodoSEO health score: the share of its checks your pages pass, weighted by severity.',
    value: health === null ? '-' : `${health}/100`,
    footer:
      health === null ? (
        'Not scored'
      ) : (
        <TickBar value={health} color={healthColor(health)} showValue={false} />
      ),
  }
}

/** The four strip cells: health, checks passed, pages crawled, issues by severity. */
function summaryCells(crawl: CodoseoCrawl): StatCellProps[] {
  const { health_score: health, checks_passed: passed, checks_total: total } = crawl.report
  const counts = severityCounts(crawl)
  return [
    healthCell(health),
    {
      label: 'Checks passed',
      help: 'Site-wide checks with no failing page.',
      value: passed === null || total === null ? '-' : `${passed}/${total}`,
      footer: 'CodoSEO checks',
    },
    {
      label: 'Pages crawled',
      help: 'Pages CodoSEO fetched in this analysis.',
      value: String(crawl.pages.length),
      footer: 'Up to 100 per analysis',
    },
    {
      label: 'Issues',
      help: 'Distinct checks that failed on at least one page, by severity.',
      value: String(counts.critical + counts.warning + counts.notice),
      footer: `${counts.critical} critical · ${counts.warning} warnings · ${counts.notice} notices`,
    },
  ]
}

/** Health score, checks passed, pages crawled and issue counts by severity. */
export function SiteAuditSummary({ crawl }: SiteAuditSummaryProps): JSX.Element {
  return (
    <div
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-2 sm:divide-x xl:grid-cols-4`}
    >
      {summaryCells(crawl).map(c => (
        <StatCell key={c.label} {...c} />
      ))}
    </div>
  )
}
