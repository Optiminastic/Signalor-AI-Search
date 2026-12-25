'use client'

import { Suspense, useState } from 'react'

import { IntegrationsToolbar } from '@/features/catalyst/components/agent-page/tools/IntegrationsToolbar'
import {
  BUSINESS_PROFILE_NAME,
  BusinessProfileRow,
  useBusinessListingFound,
} from '@/features/catalyst/components/integrations/BusinessProfileRow'
import { GithubIntegrationCard } from '@/features/catalyst/components/integrations/GithubIntegrationCard'
import { GoogleConnectSheet } from '@/features/catalyst/components/integrations/GoogleConnectSheet'
import {
  matchesFilter,
  SHOW_ALL,
  type IntegrationFilter,
} from '@/features/catalyst/components/integrations/integration-filter'
import { IntegrationCard } from '@/features/catalyst/components/integrations/IntegrationCard'
import { IntegrationsSummary } from '@/features/catalyst/components/integrations/IntegrationsSummary'
import { MoreAppsSection } from '@/features/catalyst/components/integrations/MoreAppsSection'
import {
  PropertyPickerModal,
  type PickerProvider,
} from '@/features/catalyst/components/integrations/PropertyPickerModal'
import { ShopifyConnectModal } from '@/features/catalyst/components/integrations/ShopifyConnectModal'
import { SiteConnectModal } from '@/features/catalyst/components/integrations/SiteConnectModal'
import { SlackIntegrationCard } from '@/features/catalyst/components/integrations/SlackIntegrationCard'
import type { IntegrationGroup, IntegrationWithStatus } from '@/features/catalyst/integrations-data'
import { isConnectable } from '@/hooks/useIntegrationConnect'
import type { ConnectedDetail } from '@/hooks/useIntegrations'
import { useIntegrationsPage, type IntegrationsPageState } from '@/hooks/useIntegrationsPage'
import type { OrgGithubConnection } from '@/hooks/useOrgGithubConnection'
import type { SlackConnection } from '@/hooks/useSlackConnection'

/** Providers whose "Manage" opens a property picker rather than navigating away. */
const PICKER_PROVIDERS = new Set<string>(['google-analytics', 'search-console'])

function pickerFor(slug: string): PickerProvider | undefined {
  return PICKER_PROVIDERS.has(slug) ? (slug as PickerProvider) : undefined
}

/**
 * A labelled group of rows in the integrations table. The count sits beside the
 * label so a group reads as a set, and a group with nothing to show (after a
 * search) is left out rather than shown as an empty box.
 */
function Section({
  title,
  children,
}: {
  title: string
  children: JSX.Element[]
}): JSX.Element | null {
  if (children.length === 0) return null
  return (
    <section>
      <h2 className="mb-2 flex items-baseline gap-2 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
        {title}
        <span className="text-[10.5px] font-medium tracking-normal text-[var(--cat-ink-3)]/70 normal-case">
          {children.length}
        </span>
      </h2>
      <ul className="divide-y divide-[var(--cat-border)] overflow-hidden rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
        {children}
      </ul>
    </section>
  )
}

interface GroupSectionProps {
  group: IntegrationGroup
  items: IntegrationWithStatus[]
  busySlug: string
  filter: IntegrationFilter
  details: Map<string, ConnectedDetail>
  onToggle: (slug: string, next: boolean) => void
  onManage: (slug: PickerProvider) => void
}

function groupCards({
  group,
  items,
  busySlug,
  filter,
  details,
  onToggle,
  onManage,
}: GroupSectionProps): JSX.Element[] {
  return items
    .filter(i => i.group === group && matchesFilter(i, filter))
    .map(item => {
      const picker = pickerFor(item.slug)
      return (
        <IntegrationCard
          key={item.slug}
          item={item}
          onToggle={
            isConnectable(item.slug) ? (next: boolean) => onToggle(item.slug, next) : undefined
          }
          busy={busySlug === item.slug}
          onManage={picker ? () => onManage(picker) : undefined}
          boundTo={details.get(item.slug)?.boundTo}
          needsChoice={details.get(item.slug)?.needsChoice}
        />
      )
    })
}

function GroupSection(props: GroupSectionProps): JSX.Element {
  return <Section title={props.group}>{groupCards(props)}</Section>
}

function IntegrationsHeader({
  connected,
  total,
}: {
  connected: number
  total: number
}): JSX.Element {
  return (
    <header className="cat-rise mb-4">
      <h1 className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">
        Integrations
      </h1>
      <p className="mt-0.5 text-[13px] text-[var(--cat-ink-3)]">
        Connect your stack to power GEO analysis and auto-fixes ·{' '}
        <span className="font-medium text-[var(--cat-ink-2)]">
          {connected} of {total} connected
        </span>
      </p>
    </header>
  )
}

/**
 * GitHub, Slack and the alerting catalog entries, in one band.
 *
 * These were three separate sections — "Code" holding only GitHub, "Notifications"
 * holding only Slack, and the catalog's "Automation & alerts" holding one entry.
 * Each claimed a full three-column row for a single card, so the page opened with
 * three bands that were two-thirds empty before any dense content appeared. They
 * are one job anyway: what happens around a finished run.
 */
function WorkflowSection({
  gh,
  slack,
  filter,
  extras,
}: {
  gh: OrgGithubConnection
  slack: SlackConnection
  filter: IntegrationFilter
  extras: JSX.Element[]
}): JSX.Element | null {
  const rows = [
    ...(matchesFilter({ name: 'Slack', connected: slack.connected }, filter)
      ? [<SlackIntegrationCard key="slack" s={slack} />]
      : []),
    ...(matchesFilter({ name: 'GitHub', connected: gh.connected }, filter)
      ? [<GithubIntegrationCard key="github" gh={gh} />]
      : []),
    ...extras,
  ]
  return <Section title="Alerts & code">{rows}</Section>
}

interface ConnectorSectionsProps {
  github: OrgGithubConnection
  slack: SlackConnection
  items: IntegrationWithStatus[]
  busySlug: string
  filter: IntegrationFilter
  details: Map<string, ConnectedDetail>
  onToggle: (slug: string, next: boolean) => void
  onManage: (slug: PickerProvider) => void
}

/** The catalog group folded into the workflow band rather than shown alone. */
const WORKFLOW_GROUP: IntegrationGroup = 'Automation & alerts'

/**
 * What a brand's site and its measurement run on comes first: search and analytics,
 * then the site or store platform. Alerts and code follow.
 */
const LEADING_GROUPS: IntegrationGroup[] = ['Analytics', 'Platforms']

/** Every catalog section, in order: analytics, platforms, then alerts and code. */
function ConnectorSections(props: ConnectorSectionsProps): JSX.Element {
  const { github, slack, items, filter } = props
  return (
    <div className="space-y-5">
      {LEADING_GROUPS.map(group => (
        <GroupSection key={group} {...props} group={group} items={items} />
      ))}
      <WorkflowSection
        gh={github}
        slack={slack}
        filter={filter}
        extras={groupCards({ ...props, group: WORKFLOW_GROUP })}
      />
    </div>
  )
}

/** Everything that renders over the table. The picker needs an email to query
 *  with, so it stays closed until the session resolves rather than mounting a
 *  picker that would fetch nothing. */
function Overlays({ page }: { page: IntegrationsPageState }): JSX.Element {
  const { orgId, email, picker, site, google } = page
  return (
    <>
      {page.shopifyOpen && (
        <ShopifyConnectModal orgId={orgId} onClose={() => page.setShopifyOpen(false)} />
      )}
      {google && (
        <GoogleConnectSheet
          provider={google}
          busy={page.busySlug === google}
          onContinue={page.continueWithGoogle}
          onClose={() => page.setGoogle(null)}
        />
      )}
      {site && (
        <SiteConnectModal provider={site} orgId={orgId} onClose={() => page.setSite(null)} />
      )}
      {picker && email && (
        <PropertyPickerModal
          provider={picker}
          email={email}
          orgId={orgId}
          onClose={() => page.setPicker(null)}
        />
      )}
    </>
  )
}

interface LocalSectionProps {
  orgSlug: string
  filter: IntegrationFilter
}

/** The brand's local presence: its Google Business Profile. */
function LocalSection({ orgSlug, filter }: LocalSectionProps): JSX.Element | null {
  const connected = useBusinessListingFound(orgSlug)
  if (!orgSlug || !matchesFilter({ name: BUSINESS_PROFILE_NAME, connected }, filter)) return null
  return (
    <div className="mt-5">
      <Section title="Local">{[<BusinessProfileRow key="gbp" orgSlug={orgSlug} />]}</Section>
    </div>
  )
}

interface FilterBarProps {
  filter: IntegrationFilter
  onChange: (filter: IntegrationFilter) => void
  summary: string
}

/** Search and the connected / not connected switch, above the table. */
function FilterBar({ filter, onChange, summary }: FilterBarProps): JSX.Element {
  return (
    <div className="mb-4">
      <IntegrationsToolbar
        query={filter.query}
        onQuery={query => onChange({ ...filter, query })}
        status={filter.status}
        onStatus={status => onChange({ ...filter, status })}
        summary={summary}
      />
    </div>
  )
}

function IntegrationsBody(): JSX.Element {
  const p = useIntegrationsPage()
  const [filter, setFilter] = useState<IntegrationFilter>(SHOW_ALL)

  return (
    <div className="w-full">
      <Overlays page={p} />
      <IntegrationsHeader connected={p.connectedCount} total={p.total} />

      {p.error && (
        <p className="mb-3 rounded-md bg-[#E5484D]/8 px-3 py-2 text-[12.5px] text-[#E5484D]">
          {p.error}
        </p>
      )}

      <IntegrationsSummary connected={p.connectedCount} total={p.total} />
      <FilterBar
        filter={filter}
        onChange={setFilter}
        summary={`${String(p.connectedCount)} of ${String(p.total)} connected`}
      />

      <ConnectorSections
        github={p.github}
        slack={p.slack}
        items={p.items}
        busySlug={p.busySlug}
        filter={filter}
        details={p.details}
        onToggle={p.handleToggle}
        onManage={p.setPicker}
      />
      <LocalSection orgSlug={p.orgSlug} filter={filter} />
      <MoreAppsSection filter={filter} />
    </div>
  )
}

/** Suspense boundary: `useOAuthReturn` reads search params, which Next requires
 *  to sit under one so the route can still be statically prerendered. */
export function IntegrationsView(): JSX.Element {
  return (
    <Suspense fallback={null}>
      <IntegrationsBody />
    </Suspense>
  )
}
