'use client'

import {
  ConnectButton,
  ConnectedBadge,
  ConnectorCard,
  ConnectorFooterRow,
  ConnectorSpinner,
  DisconnectButton,
  type ConnectorTone,
} from '@/features/catalyst/components/integrations/ConnectorCard'
import type { IntegrationWithStatus } from '@/features/catalyst/integrations-data'
import { Settings2 } from '@/lib/icons'

/**
 * A catalog integration, rendered with the same shell as the first-class
 * connectors (GitHub, Slack).
 *
 * These cards used to signal "connected" with a red toggle switch while the
 * connectors used a green "Connected" badge, so one page showed two different
 * connected states — and a red control next to green cards reads as an error.
 * Everything now shares `ConnectorCard`: a badge for state, an explicit Connect
 * button to start, and a disconnect control in the footer.
 */

interface IntegrationCardProps {
  item: IntegrationWithStatus
  /** Omitted for providers with no self-serve flow — no Connect button is shown. */
  onToggle?: (next: boolean) => void
  busy?: boolean
  /** Opens this provider's settings (e.g. GA4 property selection) in place.
   *  Was a `manageHref` that navigated to a bare full-page route outside the
   *  dashboard shell; the setting now opens over the card it belongs to. */
  onManage?: () => void
  /** What a connected integration reads from ("acme.com", a GA4 property name). */
  boundTo?: string
  /** Signed in, but a property still has to be chosen before any data can be read. */
  needsChoice?: boolean
}

function Action({ item, onToggle, busy }: IntegrationCardProps): JSX.Element | null {
  if (busy) return <ConnectorSpinner />
  if (item.connected) {
    return (
      <>
        <ConnectedBadge />
        {onToggle && <DisconnectButton onClick={() => onToggle(false)} name={item.name} />}
      </>
    )
  }
  // No self-serve flow (WordPress plugin, Framer plugin, an SDK snippet): the
  // description already explains the setup, so say it is set up by hand rather than show a dead control.
  if (!onToggle) return <span className="text-[12px] text-[var(--cat-ink-3)]">Manual setup</span>
  return <ConnectButton onClick={() => onToggle(true)} />
}

const MANAGE =
  'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border px-2 text-[12px] font-medium transition-colors'

/**
 * The middle column: what a connected integration reads from, and the button that
 * changes it. With nothing chosen yet the button is the row's one red control,
 * because until a property is picked the connection reads nothing.
 */
function Footer({
  item,
  onManage,
  boundTo,
  needsChoice,
}: IntegrationCardProps): JSX.Element | null {
  if (!item.connected) return null
  if (needsChoice && onManage) {
    return (
      <ConnectorFooterRow>
        <ConnectButton onClick={onManage} label="Choose property" />
      </ConnectorFooterRow>
    )
  }
  if (!boundTo && !onManage) return null
  return (
    <ConnectorFooterRow>
      {boundTo && (
        <span title={boundTo} className="min-w-0 truncate text-[12px] text-[var(--cat-ink-2)]">
          {boundTo}
        </span>
      )}
      {onManage && (
        <button
          type="button"
          onClick={onManage}
          className={`${MANAGE} border-[var(--cat-border)] text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]`}
        >
          <Settings2 size={13} strokeWidth={2} />
          Change
        </button>
      )}
    </ConnectorFooterRow>
  )
}

/** The catalog's logo, or the name's initial on its accent colour when it has none. */
function Mark({ item }: { item: IntegrationWithStatus }): JSX.Element {
  if (!item.logo) {
    return (
      <span className="text-[14px] font-semibold" style={{ color: item.accent }}>
        {item.name.charAt(0)}
      </span>
    )
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={item.logo} alt="" className="h-5 w-5 object-contain" />
}

function toneOf({ item, needsChoice }: IntegrationCardProps): ConnectorTone {
  if (needsChoice) return 'attention'
  return item.connected ? 'connected' : 'idle'
}

const NEEDS_CHOICE = 'Signed in. Choose which property to read, or nothing can be shown.'

export function IntegrationCard(props: IntegrationCardProps): JSX.Element {
  const { item, needsChoice } = props
  return (
    <ConnectorCard
      name={item.name}
      description={needsChoice ? NEEDS_CHOICE : item.description}
      mark={<Mark item={item} />}
      markStyle={{ background: `${item.accent}14` }}
      tone={toneOf(props)}
      action={<Action {...props} />}
      footer={<Footer {...props} />}
    />
  )
}
