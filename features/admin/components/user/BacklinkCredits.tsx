'use client'

import { useActionState, type ReactNode } from 'react'

import { Card, CardHead, Pill } from '@/features/admin/components/ui'
import { adjustCreditsAction, type FormState } from '@/features/admin/lib/actions'
import { fmtDateTime, fmtNumber } from '@/features/admin/lib/format'
import type { CreditEntry, CreditWallet } from '@/features/admin/lib/types'

const labelCls = 'mb-1 block text-[12px] text-ink-2'
const RECENT = 8

function Entry({ e }: { e: CreditEntry }): ReactNode {
  const positive = e.delta > 0
  return (
    <li className="border-line-soft flex items-start justify-between gap-3 border-t py-2 first:border-t-0">
      <div className="min-w-0">
        <div className="text-ink text-[13px]">{e.kind_label}</div>
        <div className="text-ink-3 truncate text-[12px]">
          {fmtDateTime(e.created_at)}
          {e.note ? ` · ${e.note}` : ''}
        </div>
      </div>
      <span
        className={`shrink-0 text-[13px] font-medium tabular-nums ${positive ? 'text-success' : 'text-ink'}`}
      >
        {positive ? '+' : '−'}
        {fmtNumber(Math.abs(e.delta))}
      </span>
    </li>
  )
}

function AdjustForm({ email }: { email: string }): ReactNode {
  const [state, action, pending] = useActionState<FormState, FormData>(
    adjustCreditsAction.bind(null, email),
    { error: null },
  )
  return (
    <form action={action} className="border-line-soft mt-3 grid grid-cols-1 gap-3 border-t pt-3">
      <div>
        <label htmlFor="credit-delta" className={labelCls}>
          Credits to add <span className="text-ink-3">(use a minus sign to remove)</span>
        </label>
        <input
          id="credit-delta"
          name="delta"
          type="number"
          step="1"
          required
          placeholder="e.g. 5000 or -500"
          className="field tabular-nums"
        />
      </div>
      <div>
        <label htmlFor="credit-reason" className={labelCls}>
          Reason <span className="text-ink-3">(saved in the audit log)</span>
        </label>
        <input
          id="credit-reason"
          name="reason"
          required
          minLength={3}
          maxLength={500}
          placeholder="e.g. Pilot customer, agreed on call"
          className="field"
        />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-solid">
          {pending ? 'Saving…' : 'Change credits'}
        </button>
        <p
          role="status"
          aria-live="polite"
          className={`text-[13px] ${state.error ? 'text-danger' : 'text-success'}`}
        >
          {state.error ?? (state.ok ? 'Saved.' : '')}
        </p>
      </div>
    </form>
  )
}

/** Backlink credits: balance, recent ledger and a staff adjustment form. */
export function BacklinkCredits({
  wallet,
  canAdjust,
}: {
  wallet: CreditWallet
  canAdjust: boolean
}): ReactNode {
  const recent = wallet.history.slice(0, RECENT)
  return (
    <Card id="backlink-credits">
      <CardHead title="Backlink credits" action={<Pill tone="brand">Marketplace</Pill>} />
      <div className="text-ink font-display text-[28px] font-semibold tabular-nums">
        {fmtNumber(wallet.balance)}
        <span className="text-ink-3 ml-1.5 text-[13px] font-normal">credits</span>
      </div>
      {recent.length ? (
        <ul className="mt-2">
          {recent.map(e => (
            <Entry key={e.id} e={e} />
          ))}
        </ul>
      ) : (
        <p className="text-ink-3 mt-1 text-[13px]">No credit activity yet.</p>
      )}
      {canAdjust ? <AdjustForm email={wallet.email} /> : null}
    </Card>
  )
}
