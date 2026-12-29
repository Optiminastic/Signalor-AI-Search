'use client'

import { useState } from 'react'

import { ToolText } from '@/features/catalyst/components/agent-page/ToolText'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { AppWrite, AppWriteDecision, AppWriteStatus } from '@/lib/api/agent-mode-app-writes'
import { AlertTriangle, CheckCircle2, Timer, XCircle, type LucideIcon } from '@/lib/icons'

interface AppWriteCardProps {
  write: AppWrite
  /** False for anyone but the brand's owner: they can read the change, not decide it. */
  canDecide: boolean
  busy: boolean
  onDecide: (writeId: number, decision: AppWriteDecision) => void
  /** Hands a refused change back to the Agent to correct; left out when the person can only read. */
  onFix?: (write: AppWrite) => void
}

const LOGOS = 'https://logos.composio.dev/api'
const LOGO_PX = 20
const SECONDARY =
  'h-[34px] rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none disabled:opacity-50'

const OUTCOME: Record<
  Exclude<AppWriteStatus, 'pending'>,
  { label: string; icon: LucideIcon; className: string }
> = {
  running: { label: 'Writing now', icon: Timer, className: 'text-[var(--cat-ink-3)]' },
  done: { label: 'Written', icon: CheckCircle2, className: 'text-success' },
  failed: { label: 'The app refused it', icon: XCircle, className: 'text-destructive' },
  unknown: { label: 'Outcome not known', icon: AlertTriangle, className: 'text-warning' },
  rejected: { label: 'Rejected, not written', icon: XCircle, className: 'text-[var(--cat-ink-3)]' },
}

function Head({ write }: { write: AppWrite }): JSX.Element {
  return (
    <div className="flex items-start gap-2.5">
      {/* External logo host: a plain img, like the dashboard's other external images. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${LOGOS}/${write.toolkit}`}
        alt=""
        width={LOGO_PX}
        height={LOGO_PX}
        loading="lazy"
        className="mt-0.5 size-5 shrink-0 object-contain"
      />
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] leading-snug font-semibold text-[var(--cat-ink)]">
          <ToolText>{write.summary}</ToolText>
        </p>
        <p className="mt-0.5 truncate text-[11.5px] text-[var(--cat-ink-3)]">
          {write.actionName || write.action} · {write.toolkit}
        </p>
      </div>
    </div>
  )
}

/** Exactly what will be sent to the app: the owner approves this, not the summary. */
function Payload({ write }: { write: AppWrite }): JSX.Element {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-2.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(now => !now)}
        className="text-[12px] text-[var(--cat-ink-2)] underline decoration-[var(--cat-ink-3)] underline-offset-2 hover:text-[var(--cat-ink)]"
      >
        {open ? 'Hide what will be sent' : 'See exactly what will be sent'}
      </button>
      {open && (
        <pre className="mt-2 max-h-64 overflow-auto rounded-md bg-[var(--cat-hover)] p-3 font-mono text-[11.5px] leading-relaxed break-words whitespace-pre-wrap text-[var(--cat-ink)]">
          {JSON.stringify(write.arguments, null, 2)}
        </pre>
      )}
    </div>
  )
}

function Outcome({ write, onFix }: Pick<AppWriteCardProps, 'write' | 'onFix'>): JSX.Element | null {
  if (write.status === 'pending') return null
  const outcome = OUTCOME[write.status]
  const Icon = outcome.icon
  return (
    <div className="mt-2.5">
      <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--cat-ink)]">
        <Icon size={15} aria-hidden="true" className={outcome.className} /> {outcome.label}
      </p>
      {write.error && <p className="mt-1 text-[12px] text-[var(--cat-ink-2)]">{write.error}</p>}
      {write.status === 'failed' && onFix && (
        <button type="button" onClick={() => onFix(write)} className={`${SECONDARY} mt-2.5`}>
          Ask the Agent to fix it
        </button>
      )}
    </div>
  )
}

function Decide({ write, canDecide, busy, onDecide }: AppWriteCardProps): JSX.Element | null {
  if (write.status !== 'pending') return null
  if (!canDecide) {
    return (
      <p className="mt-3 text-[12px] text-[var(--cat-ink-3)]">
        Only the brand&apos;s owner can approve or reject this.
      </p>
    )
  }
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <PrimaryButton disabled={busy} onClick={() => onDecide(write.id, 'approve')}>
        {busy ? 'Working...' : 'Approve and write'}
      </PrimaryButton>
      <button
        type="button"
        disabled={busy}
        onClick={() => onDecide(write.id, 'reject')}
        className={SECONDARY}
      >
        Reject
      </button>
      <span className="text-[11.5px] text-[var(--cat-ink-3)]">
        Nothing is written until you approve.
      </span>
    </div>
  )
}

/** One change the Agent wants to make in a connected app, for the owner to approve or reject. */
export function AppWriteCard(props: AppWriteCardProps): JSX.Element {
  const { write } = props
  return (
    <article
      aria-label={write.summary}
      className="rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] p-3.5"
    >
      <Head write={write} />
      <Payload write={write} />
      <Outcome write={write} onFix={props.onFix} />
      <Decide {...props} />
    </article>
  )
}
