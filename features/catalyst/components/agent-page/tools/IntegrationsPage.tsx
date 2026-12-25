'use client'

import { useState } from 'react'

import {
  INTEGRATION_COLUMNS,
  IntegrationRow,
} from '@/features/catalyst/components/agent-page/tools/IntegrationRow'
import {
  connectedSummary,
  filterIntegrations,
  type Integration,
  type StatusFilter,
} from '@/features/catalyst/components/agent-page/tools/integrations-model'
import { IntegrationsToolbar } from '@/features/catalyst/components/agent-page/tools/IntegrationsToolbar'
import { useAgentIntegrations } from '@/hooks/useAgentIntegrations'

interface IntegrationsPageProps {
  orgSlug: string
}

const HEAD =
  'text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase max-md:hidden'

interface TableProps {
  shown: Integration[]
  isLoading: boolean
}

function Table({ shown, isLoading }: TableProps): JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)]">
      <div className={`${INTEGRATION_COLUMNS} border-b border-[var(--cat-border)] px-4 py-2.5`}>
        <span className={HEAD}>Tool</span>
        <span className={HEAD}>Used for</span>
        <span className={`${HEAD} text-right`}>Connection</span>
      </div>
      {shown.length === 0 ? (
        <p className="px-4 py-8 text-center text-[13px] text-[var(--cat-ink-3)]">
          {isLoading ? 'Loading your tools…' : 'No tool matches that.'}
        </p>
      ) : (
        <ul>
          {shown.map(item => (
            <IntegrationRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * The Integrations page: every outside tool the Agent can use for this brand, as one
 * table. Each row says what the tool is used for and connects or disconnects it.
 */
export function IntegrationsPage({ orgSlug }: IntegrationsPageProps): JSX.Element {
  const integrations = useAgentIntegrations(orgSlug)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const shown = filterIntegrations(integrations.items, { query, status })
  return (
    <div className="flex flex-col gap-3">
      <p className="max-w-[70ch] text-[13px] leading-snug text-[var(--cat-ink-2)]">
        Connect the tools the Agent works with. It sends only after you approve, and it changes
        something in a connected app only after you approve that change.
      </p>
      <IntegrationsToolbar
        query={query}
        onQuery={setQuery}
        status={status}
        onStatus={setStatus}
        summary={connectedSummary(integrations.items)}
      />
      {integrations.notices.map(notice => (
        <p
          key={notice}
          role="status"
          className="rounded-lg border border-[var(--cat-border)] bg-[var(--cat-hover)] px-3 py-2 text-[12.5px] text-[var(--cat-ink)]"
        >
          {notice}
        </p>
      ))}
      <Table shown={shown} isLoading={integrations.isLoading} />
    </div>
  )
}
