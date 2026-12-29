'use client'

import type { CSSProperties, ReactNode } from 'react'

import { Check, ChevronDown, Loader2, Unlink2 } from '@/lib/icons'

/**
 * The row and controls every integration shares: the first-class connectors
 * (GitHub, Slack), the catalog and the agent's apps. One shell, so the page reads
 * as one table and no connector can drift into its own design.
 */

/**
 * One row of the integrations table: who it is, its live setting, and its state.
 * The last column is a fixed width so every row's columns line up, and the whole
 * row stacks on a phone.
 */
export const CONNECTOR_COLUMNS =
  'grid grid-cols-1 gap-x-4 gap-y-2 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_190px] md:items-center'
const ROW_BASE = `group relative px-4 py-3 transition-colors duration-200 hover:bg-[var(--cat-hover)]/40 ${CONNECTOR_COLUMNS}`

/**
 * `attention` is for connected-but-inert: a workspace with no channel, a GitHub
 * App with no repo chosen. Green would promise delivery that isn't happening.
 */
export type ConnectorTone = 'idle' | 'connected' | 'attention'

/**
 * A thin edge on the row's leading side, and only when the row needs a click:
 * a connected row is done, and its "Connected" badge already says so.
 */
const TONE_EDGE: Record<ConnectorTone, string> = {
  idle: '',
  connected: '',
  attention: 'shadow-[inset_2px_0_0_#e04a3d]',
}

export interface ConnectorCardProps {
  name: string
  description: string
  /** Brand glyph, rendered inside the tinted tile. */
  mark: ReactNode
  /** Background for the 36px logo tile, e.g. `bg-[#4A154B]`. */
  markClassName?: string
  /** Tile background when the brand colour is data, not a class (catalog accents). */
  markStyle?: CSSProperties
  tone: ConnectorTone
  /** Top-right slot: the Connect button, a spinner, or the connected badge. */
  action: ReactNode
  /** Below-the-fold slot: the picker row, or a cancel link while connecting. */
  footer?: ReactNode
  /** Shown above the footer in red — a real failure, not a hint. */
  error?: string | null
}

/** Logo tile, then the name over one line of what the integration does. */
function Identity(props: ConnectorCardProps): JSX.Element {
  const { name, description, mark, markClassName = '', markStyle } = props
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        style={markStyle}
        className={`grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg text-white ${markClassName}`}
      >
        {mark}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13.5px] font-semibold text-[var(--cat-ink)]">{name}</p>
        <p title={description} className="truncate text-[12px] text-[var(--cat-ink-2)]">
          {description}
        </p>
      </div>
    </div>
  )
}

export function ConnectorCard(props: ConnectorCardProps): JSX.Element {
  const { tone, action, footer, error } = props
  return (
    <li className={`${ROW_BASE} ${TONE_EDGE[tone]}`}>
      <Identity {...props} />
      <div className="min-w-0">{footer}</div>
      <div className="flex items-center gap-1.5 md:justify-end">{action}</div>
      {error && (
        <p role="alert" className="text-[11.5px] font-medium text-[#E5484D] md:col-span-3">
          {error}
        </p>
      )}
    </li>
  )
}

export function ConnectorSpinner(): JSX.Element {
  return <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
}

export function ConnectedBadge(): JSX.Element {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(47,190,126,0.12)] px-2 py-0.5 text-[11px] font-semibold text-[#1e8a5c]">
      <Check size={12} strokeWidth={3} />
      Connected
    </span>
  )
}

/**
 * The one filled control on a connector card, always in the brand red.
 *
 * It used to take the provider's own accent (`style={{background: item.accent}}`),
 * so a single screen showed a Shopify-green button beside a WordPress-blue one
 * beside a Slack-aubergine one. DESIGN.md §B2 reserves hue for the brand in
 * buttons and active states precisely to stop that: with six vendor colours
 * competing, none of them reads as "the thing to click". The vendor's colour
 * still tints its logo tile, which is where a brand mark belongs.
 */
export function ConnectButton({
  onClick,
  mark,
  label = 'Connect',
}: {
  onClick: () => void
  mark?: ReactNode
  label?: string
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-primary-strong inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#c53f34]"
    >
      {mark}
      {label}
    </button>
  )
}

/**
 * The live setting of a connected row (its repo, channel or Manage link), in the
 * table's middle column. Shared so every connector lines up in one table.
 */
export function ConnectorFooterRow({ children }: { children: ReactNode }): JSX.Element {
  return <div className="flex items-center gap-2">{children}</div>
}

export function DisconnectButton({
  onClick,
  busy,
  name,
  title,
}: {
  onClick: () => void
  busy?: boolean
  name: string
  title?: string
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-label={`Disconnect ${name}`}
      title={title ?? `Disconnect ${name}`}
      className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[#E5484D] disabled:opacity-60"
    >
      {busy ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Unlink2 className="h-3.5 w-3.5" />
      )}
    </button>
  )
}

export function CancelButton({ onClick }: { onClick: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="self-start text-[11.5px] font-medium text-neutral-500 transition-colors hover:text-[var(--cat-ink)]"
    >
      Cancel
    </button>
  )
}

/**
 * The picker row. A hairline rule separates the live setting from the card's
 * marketing copy, and the label column is fixed-width so "Channel" and
 * "Repository" line up when the two cards sit side by side in the grid.
 */
export function ConnectorFooter({
  label,
  control,
  onDisconnect,
  disconnecting,
  disconnectTitle,
  name,
}: {
  label: string
  control: ReactNode
  onDisconnect: () => void
  disconnecting: boolean
  disconnectTitle?: string
  name: string
}): JSX.Element {
  return (
    <ConnectorFooterRow>
      <span className="w-[52px] shrink-0 text-[11px] text-[var(--cat-ink-3)]">{label}</span>
      {control}
      <DisconnectButton
        onClick={onDisconnect}
        busy={disconnecting}
        name={name}
        title={disconnectTitle}
      />
    </ConnectorFooterRow>
  )
}

const CONTROL_BASE =
  'h-7 w-full min-w-0 truncate rounded-md border px-2 text-[11.5px] text-[var(--cat-ink-2)]'

export interface ConnectorOption {
  value: string
  label: string
}

interface ConnectorSelectProps {
  value: string
  options: ConnectorOption[]
  onChange: (value: string) => void
  disabled?: boolean
  /** Nothing chosen yet — red edge, and a forced placeholder option. */
  needsChoice?: boolean
  placeholder: string
  ariaLabel: string
  title?: string
  mono?: boolean
}

function selectClassName({ needsChoice, mono }: ConnectorSelectProps): string {
  const edge = needsChoice ? 'border-[#e04a3d]' : 'border-[var(--cat-border)]'
  return `${CONTROL_BASE} ${edge} ${mono ? 'font-mono' : ''} appearance-none bg-[var(--cat-card)] pr-6 outline-none focus:border-[var(--cat-ink-3)] disabled:opacity-60`
}

/**
 * A native select with the browser's chrome stripped and our own chevron, so it
 * matches the read-only value box beside it on the other card.
 */
export function ConnectorSelect(props: ConnectorSelectProps): JSX.Element {
  const { value, options, onChange, disabled, needsChoice, placeholder, ariaLabel, title } = props
  return (
    <span className="relative min-w-0 flex-1">
      <select
        value={value}
        disabled={disabled}
        onChange={e => onChange(e.target.value)}
        aria-label={ariaLabel}
        title={title}
        className={selectClassName(props)}
      >
        {/* Force a deliberate pick rather than defaulting to whichever option
            happens to be first in the list. */}
        {(needsChoice || !value) && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-1.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--cat-ink-3)]" />
    </span>
  )
}

/** The settled, single-option case: same box as the select, minus the affordance. */
export function ConnectorValue({
  value,
  title,
  mono,
}: {
  value: string
  title?: string
  mono?: boolean
}): JSX.Element {
  return (
    <span
      title={title}
      className={`${CONTROL_BASE} ${mono ? 'font-mono' : ''} flex items-center border-transparent bg-[var(--cat-hover)]`}
    >
      {value}
    </span>
  )
}
