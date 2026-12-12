'use client'

import { useState } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { DataState } from '@/features/catalyst/components/DataState'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { BRAND, BRAND_SOFT } from '@/features/catalyst/constants'
import { useActiveProject } from '@/hooks/useActiveProject'
import { profileErrorKind, useBacklinkProfile } from '@/hooks/useBacklinkProfile'
import type { BacklinkProfile, ProfileDomain } from '@/lib/api/backlinkProfile'

import { GrowthChart } from './GrowthChart'
import { ProfileStats } from './ProfileStats'
import { ProfileTable } from './ProfileTable'
import { WonLostChart } from './WonLostChart'

function updatedLabel(iso: string): string {
  const d = new Date(iso)
  const day = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return `Updated ${day}, ${time}`
}

function DomainChip({
  domain,
  selected,
  onSelect,
}: {
  domain: ProfileDomain
  selected: boolean
  onSelect: () => void
}): JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] transition-colors ${
        selected
          ? 'border-[var(--cat-ink-3)] bg-[var(--cat-card)] font-semibold text-[var(--cat-ink)] shadow-sm'
          : 'border-[var(--cat-border)] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]'
      }`}
    >
      <SiteFavicon domain={domain.domain} size={16} />
      {domain.domain}
      {domain.is_brand && (
        <span
          className="rounded px-1.5 py-[1px] text-[10px] font-semibold tracking-wide uppercase"
          style={{ color: BRAND, background: BRAND_SOFT }}
        >
          You
        </span>
      )}
    </button>
  )
}

/** The brand first, then each tracked competitor. */
function DomainSwitcher({
  data,
  onChange,
}: {
  data: BacklinkProfile
  onChange: (d: string) => void
}): JSX.Element {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2" role="tablist" aria-label="Domain">
      {data.domains.map(d => (
        <DomainChip
          key={d.domain}
          domain={d}
          selected={d.domain === data.domain}
          onSelect={() => onChange(d.domain)}
        />
      ))}
    </div>
  )
}

function NoHistory({ text }: { text: string }): JSX.Element {
  return <p className="text-[13px] text-[var(--cat-ink-3)]">{text}</p>
}

/** Domain heading, headline numbers and growth on the left; won and lost on the right. */
function OverviewCard({ data }: { data: BacklinkProfile }): JSX.Element {
  const hasHistory = data.history.length > 0
  return (
    <Card className="!p-0">
      <div className="grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <SiteFavicon domain={data.domain} size={22} />
              <h2 className="text-[20px] font-semibold text-[var(--cat-ink)]">{data.domain}</h2>
              <span className="text-[12px] text-[var(--cat-ink-3)]">incl. subdomains</span>
            </div>
            <span className="text-[12px] text-[var(--cat-ink-3)]">
              {updatedLabel(data.updated_at)}
            </span>
          </div>
          <ProfileStats summary={data.summary} />
          <div className="mt-6 border-t border-[var(--cat-border)] pt-5">
            {hasHistory ? (
              <GrowthChart history={data.history} />
            ) : (
              <NoHistory text="No monthly history yet." />
            )}
          </div>
        </div>
        <div className="border-t border-[var(--cat-border)] p-5 lg:border-t-0 lg:border-l">
          {hasHistory ? (
            <WonLostChart history={data.history} />
          ) : (
            <NoHistory text="No won or lost links yet." />
          )}
        </div>
      </div>
    </Card>
  )
}

const NOT_CONFIGURED = {
  title: 'Backlink data isn’t connected yet',
  hint: 'Ask your Signalor admin to set up DataForSEO.',
}
const NO_DATA = {
  title: 'No backlink data yet',
  hint: 'Run an analysis for this brand to see who links to it.',
}

interface ProfileState {
  slug: string | undefined
  data: BacklinkProfile | undefined
  setPicked: (domain: string) => void
  loading: boolean
  failed: boolean
  empty: boolean
  copy: { title: string; hint: string }
}

function useProfileState(): ProfileState {
  const { slug, isLoading: projectLoading } = useActiveProject()
  const [picked, setPicked] = useState<string | undefined>(undefined)
  const { data, isLoading, isError, error } = useBacklinkProfile(slug, picked)
  const notConfigured = isError && profileErrorKind(error) === 'not_configured'
  return {
    slug,
    data,
    setPicked,
    loading: projectLoading || isLoading,
    failed: isError && !notConfigured,
    empty: notConfigured || (!isLoading && !data),
    copy: notConfigured ? NOT_CONFIGURED : NO_DATA,
  }
}

/**
 * Backlinks > Profile: who links to the brand and how that is changing, with the
 * same view for each tracked competitor. Numbers come from DataForSEO, refreshed daily.
 */
export function ProfilePanel(): JSX.Element {
  const { slug, data, setPicked, loading, failed, empty, copy } = useProfileState()

  return (
    <div className="cat-rise">
      {data && data.domains.length > 1 && <DomainSwitcher data={data} onChange={setPicked} />}
      <DataState
        isLoading={loading}
        isError={failed}
        isEmpty={empty}
        emptyTitle={copy.title}
        emptyHint={copy.hint}
      >
        {data && slug && (
          <div className="flex flex-col gap-4">
            <OverviewCard data={data} />
            <Card className="!p-0">
              <ProfileTable slug={slug} domain={data.domain} />
            </Card>
          </div>
        )}
      </DataState>
    </div>
  )
}
