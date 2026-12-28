'use client'

import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'

import { FinderKeyForm } from '@/features/catalyst/components/agent-page/tools/FinderKeyForm'
import { IntegrationAction } from '@/features/catalyst/components/agent-page/tools/IntegrationAction'
import { IntegrationLogo } from '@/features/catalyst/components/agent-page/tools/IntegrationLogo'
import {
  CAPABILITY_LABELS,
  type Capability,
  type Integration,
} from '@/features/catalyst/components/agent-page/tools/integrations-model'
import {
  BarChart3,
  Eye,
  FileText,
  Gauge,
  MapPin,
  Megaphone,
  PenLine,
  Send,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
} from '@/lib/icons'

const CAPABILITY_ICONS: Record<Capability, LucideIcon> = {
  send: Send,
  contacts: Users,
  keywords: Gauge,
  clicks: BarChart3,
  social: Megaphone,
  read: Eye,
  write: PenLine,
  listing: MapPin,
  reviews: Star,
  traffic: TrendingUp,
  store: ShoppingBag,
  content: FileText,
}
/** The same three columns as the table's header. The last is a fixed width, so rows line up. */
export const INTEGRATION_COLUMNS =
  'grid grid-cols-1 gap-x-4 gap-y-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_230px] md:items-center'
const CHIP =
  'inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2 text-[12px] whitespace-nowrap text-[var(--cat-ink-2)]'
const IN_USE =
  'text-primary-ink rounded-sm bg-[rgba(224,74,61,0.1)] px-1.5 text-[10.5px] font-semibold'

function Capabilities({ uses }: { uses: Capability[] }): JSX.Element {
  return (
    <span className="flex flex-wrap gap-1.5">
      {uses.map(use => {
        const Icon = CAPABILITY_ICONS[use]
        return (
          <span key={use} className={CHIP}>
            <Icon size={13} strokeWidth={2} aria-hidden className="text-[var(--cat-ink-3)]" />
            {CAPABILITY_LABELS[use]}
          </span>
        )
      })}
    </span>
  )
}

function Identity({ item }: { item: Integration }): JSX.Element {
  // A built-in tool says its state on the right, so it is not repeated under the name.
  const detail = item.connect.kind === 'none' ? '' : item.detail
  return (
    <span className="flex min-w-0 items-center gap-3">
      <IntegrationLogo item={item} />
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="truncate text-[13.5px] font-medium text-[var(--cat-ink)]">
            {item.name}
          </span>
          {item.inUse && <span className={IN_USE}>In use</span>}
        </span>
        {detail && (
          <span className="block truncate text-[12px] text-[var(--cat-ink-3)]">{detail}</span>
        )}
      </span>
    </span>
  )
}

/** One tool: its logo and name, what it is used for, and connect or disconnect. */
export function IntegrationRow({ item }: { item: Integration }): JSX.Element {
  const [keyOpen, setKeyOpen] = useState(false)
  const { connectWithKey } = item
  return (
    <li className="border-b border-[var(--cat-border)] px-4 py-3 transition-colors last:border-b-0 hover:bg-[var(--cat-hover)]/40">
      <div className={INTEGRATION_COLUMNS}>
        <Identity item={item} />
        <Capabilities uses={item.uses} />
        <IntegrationAction
          item={item}
          keyOpen={keyOpen}
          onToggleKey={() => setKeyOpen(open => !open)}
        />
      </div>
      {keyOpen && connectWithKey && !item.connected && (
        <div className="mt-3 max-w-[520px] md:ml-11">
          <FinderKeyForm
            finder={{ provider: item.id.replace(/^keywords:/, ''), label: item.name }}
            busy={item.busy}
            onConnect={connectWithKey}
          />
        </div>
      )}
      {item.error && (
        <p role="alert" className="mt-2 text-[12px] text-[var(--cat-ink-2)] md:ml-11">
          {item.error}
        </p>
      )}
    </li>
  )
}
