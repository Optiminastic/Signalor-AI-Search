'use client'

import Link from 'next/link'

import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { enginesNote } from '@/features/catalyst/components/crawlers/ai-pages-note'
import { VolumeRow } from '@/features/catalyst/components/crawlers/CrawlerBreakdownCards'
import { DataState } from '@/features/catalyst/components/DataState'
import { BRAND } from '@/features/catalyst/constants'
import { useBrandPath } from '@/hooks/useBrandPath'
import { AI_PAGES_DAYS, useGaAiPages } from '@/hooks/useGaAiPages'

function ConnectHint(): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <p className="py-3 text-[12px] text-[var(--cat-ink-3)]">
      Connect Google Analytics to see which pages AI assistants send visitors to.{' '}
      <Link
        href={brandPath('integrations')}
        className="font-semibold text-[var(--cat-ink)] underline"
      >
        Connect
      </Link>
    </p>
  )
}

/** Pages AI assistants cited well enough that people clicked through, from the brand's GA4. */
export function AiCitedPagesCard(): JSX.Element {
  const { data, isLoading, isError, connected } = useGaAiPages()
  const pages = data?.pages ?? []
  const max = Math.max(1, ...pages.map(p => p.sessions))
  return (
    <Card>
      <CardHead title="Pages AI sends visitors to" />
      <p className="mb-2 text-[11px] text-[var(--cat-ink-3)]">
        Visits that came from an AI answer, last {AI_PAGES_DAYS} days. These pages were cited.
      </p>
      {!connected ? (
        <ConnectHint />
      ) : (
        <DataState
          isLoading={isLoading}
          isError={isError}
          isEmpty={pages.length === 0}
          emptyTitle="No visits from AI assistants yet"
          emptyHint="Pages show here once someone clicks a link inside a ChatGPT, Perplexity, Gemini, Claude or Copilot answer."
        >
          <div className="divide-y divide-[var(--cat-border-soft)]">
            {pages.slice(0, 10).map(page => (
              <VolumeRow
                key={page.path}
                label={page.path}
                note={enginesNote(page)}
                hits={page.sessions}
                max={max}
                color={BRAND}
              />
            ))}
          </div>
        </DataState>
      )}
    </Card>
  )
}
