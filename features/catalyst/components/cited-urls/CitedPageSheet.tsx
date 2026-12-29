'use client'

import { useState } from 'react'

import {
  InfluentialSection,
  Section,
  SignalList,
  WhyCited,
  YouVersus,
} from '@/features/catalyst/components/cited-urls/CitedPageParts'
import { DataState } from '@/features/catalyst/components/DataState'
import { SideSheet } from '@/features/catalyst/components/SideSheet'
import { engineLabel } from '@/features/catalyst/engine-logos'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCitedPage } from '@/hooks/useCitedPage'
import type { CitedPage, CitedUrl } from '@/lib/api/cited-urls'

const ALL_ENGINES = ''

interface EngineFilterProps {
  engines: string[]
  value: string
  onChange: (engine: string) => void
}

/** All engines, or one: the section AI used is judged on that engine's answers only. */
function EngineFilter({ engines, value, onChange }: EngineFilterProps): JSX.Element | null {
  if (engines.length < 2) return null
  const options = [ALL_ENGINES, ...engines]
  return (
    <div role="group" aria-label="Engine" className="flex flex-wrap gap-1.5 px-5 pt-4">
      {options.map(engine => (
        <button
          key={engine || 'all'}
          type="button"
          aria-pressed={value === engine}
          onClick={() => onChange(engine)}
          className={`rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
            value === engine
              ? 'border-[var(--cat-ink)] bg-[var(--cat-ink)] text-[var(--cat-card)]'
              : 'border-[var(--cat-border)] text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]'
          }`}
        >
          {engine ? engineLabel(engine) : 'All engines'}
        </button>
      ))}
    </div>
  )
}

interface CitedPageSheetProps {
  row: CitedUrl
  onClose: () => void
}

/** The inspector's sections for one page; only the site facts when the page could not be read. */
function SheetBody({ page }: { page: CitedPage }): JSX.Element {
  return (
    <>
      <Section title="Why AI cited it">
        <WhyCited page={page} />
        {!page.fetched && (
          <p className="mt-2 text-[13px] text-[var(--cat-ink-2)]">
            We could not read the page itself, so only site facts are shown.
          </p>
        )}
      </Section>
      {page.fetched && (
        <>
          <Section title="The section AI used">
            <InfluentialSection page={page} />
          </Section>
          <Section title="What the page offers AI">
            <SignalList page={page} />
          </Section>
          <Section title="You vs this page">
            <YouVersus page={page} />
          </Section>
        </>
      )}
    </>
  )
}

/** Why AI cited this page, and how it compares with yours. */
export function CitedPageSheet({ row, onClose }: CitedPageSheetProps): JSX.Element {
  const { slug } = useActiveProject()
  const [engine, setEngine] = useState(ALL_ENGINES)
  const { data, isLoading, isError } = useCitedPage(slug, row.url, engine)
  return (
    <SideSheet
      label="Why AI cited this page"
      size="regular"
      onClose={onClose}
      header={
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold text-[var(--cat-ink)]">
            {row.title || row.domain}
          </p>
          <p className="truncate text-[12px] text-[var(--cat-ink-3)]">{row.url}</p>
        </div>
      }
    >
      <EngineFilter engines={row.engines} value={engine} onChange={setEngine} />
      <DataState
        isLoading={isLoading}
        isError={isError}
        emptyTitle="Could not inspect this page"
        emptyHint="Try again in a moment."
      >
        {data && <SheetBody page={data} />}
      </DataState>
    </SideSheet>
  )
}
