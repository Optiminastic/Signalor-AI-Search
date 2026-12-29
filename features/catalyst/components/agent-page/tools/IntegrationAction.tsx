'use client'

import { KeyRound } from 'lucide-react'
import Link from 'next/link'

import type { Integration } from '@/features/catalyst/components/agent-page/tools/integrations-model'
import { ArrowRight, ArrowUpRight, Check, Plus } from '@/lib/icons'

const BUTTON =
  'inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] font-semibold whitespace-nowrap text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none disabled:cursor-wait disabled:opacity-60'
const QUIET =
  'inline-flex h-[34px] shrink-0 items-center rounded-lg px-2.5 text-[12.5px] whitespace-nowrap text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none disabled:opacity-60'
const ICON = { size: 15, strokeWidth: 2.2, 'aria-hidden': true } as const

interface IntegrationActionProps {
  item: Integration
  /** Whether the API key form under the row is open. */
  keyOpen: boolean
  onToggleKey: () => void
}

function ConnectedState({ item }: { item: Integration }): JSX.Element {
  return (
    <>
      <span className="text-success inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium">
        <Check size={14} strokeWidth={2.6} aria-hidden />
        {item.connect.kind === 'none' ? item.detail || 'Included' : 'Connected'}
      </span>
      {item.disconnect && (
        <button
          type="button"
          disabled={item.busy}
          onClick={item.disconnect}
          aria-label={`Disconnect ${item.name}`}
          className={QUIET}
        >
          {item.busy ? 'Disconnecting…' : 'Disconnect'}
        </button>
      )}
    </>
  )
}

function KeyToggle({ item, keyOpen, onToggleKey }: IntegrationActionProps): JSX.Element {
  const primary = item.connect.kind === 'key'
  return (
    <button
      type="button"
      onClick={onToggleKey}
      aria-expanded={keyOpen}
      aria-label={`Connect ${item.name} with an API key`}
      className={primary ? BUTTON : QUIET}
    >
      {primary && <KeyRound {...ICON} />}
      {primary ? 'Add API key' : 'Use API key'}
    </button>
  )
}

/** The main way to connect: the tool's sign-in, or the page of ours where it is connected. */
function ConnectButton({ item }: { item: Integration }): JSX.Element | null {
  const way = item.connect
  if (way.kind === 'sign_in') {
    return (
      <button
        type="button"
        disabled={item.busy}
        onClick={way.run}
        aria-label={`${way.label} ${item.name}`}
        className={BUTTON}
      >
        <Plus {...ICON} />
        {item.busy ? 'Opening…' : way.label}
      </button>
    )
  }
  if (way.kind === 'open') {
    return (
      <button
        type="button"
        onClick={way.run}
        aria-label={`${way.label}: ${item.name}`}
        className={BUTTON}
      >
        {way.label}
        <ArrowRight {...ICON} />
      </button>
    )
  }
  if (way.kind === 'link') {
    const label = way.label ?? 'Connect'
    return (
      <Link href={way.href} aria-label={`${label}: ${item.name}`} className={BUTTON}>
        <ArrowUpRight {...ICON} />
        {label}
      </Link>
    )
  }
  return null
}

/** The right side of a row: its state, and what the owner can do about it. */
export function IntegrationAction(props: IntegrationActionProps): JSX.Element {
  const { item } = props
  if (item.connected) {
    return (
      <span className="flex items-center gap-1.5 md:justify-end">
        <ConnectedState item={item} />
        {item.connect.kind === 'open' && <ConnectButton item={item} />}
      </span>
    )
  }
  if (item.connect.kind === 'none') {
    return (
      <span className="text-[12.5px] text-[var(--cat-ink-3)] md:text-right">{item.detail}</span>
    )
  }
  return (
    <span className="flex items-center gap-1.5 md:justify-end">
      {item.connectWithKey && <KeyToggle {...props} />}
      <ConnectButton item={item} />
    </span>
  )
}
