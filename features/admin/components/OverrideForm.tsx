'use client'

import { useActionState, useState, type ReactNode } from 'react'

import { setOverrideAction, type FormState } from '@/features/admin/lib/actions'
import { LIMIT_KEYS } from '@/features/admin/lib/types'

const field = 'field'
const labelCls = 'mb-1 block text-[12px] text-ink-2'

type Props = { email: string; current: Record<string, number | null>; initialKey?: string }

/** Set (or replace) one limit for this account. Validated again on the server. */
export function OverrideForm({ email, current, initialKey }: Props): ReactNode {
  const [state, action, pending] = useActionState<FormState, FormData>(
    setOverrideAction.bind(null, email),
    { error: null },
  )
  const start = LIMIT_KEYS.some(k => k.key === initialKey)
    ? (initialKey as string)
    : LIMIT_KEYS[0].key
  const [key, setKey] = useState(start)
  const meta = LIMIT_KEYS.find(k => k.key === key) ?? LIMIT_KEYS[0]
  const now = current[key]
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)

  return (
    <form
      action={action}
      onReset={e => {
        // After a save React resets the fields; keep the limit the user just edited selected.
        const select = e.currentTarget.elements.namedItem('limit_key') as HTMLSelectElement | null
        requestAnimationFrame(() => {
          if (select) select.value = key
        })
      }}
      className="grid grid-cols-1 gap-3 md:grid-cols-[1.4fr_0.8fr_1fr]"
    >
      <div>
        <label htmlFor="limit_key" className={labelCls}>
          Limit
        </label>
        <select
          id="limit_key"
          name="limit_key"
          defaultValue={start}
          onChange={e => setKey(e.target.value)}
          className={field}
        >
          {LIMIT_KEYS.map(k => (
            <option key={k.key} value={k.key}>
              {k.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="value" className={labelCls}>
          New value <span className="text-ink-3">({meta.hint})</span>
        </label>
        <input
          id="value"
          name="value"
          type="number"
          required
          min={key === 'max_prompts' ? 1 : 0}
          step={meta.unit === 'usd' ? '0.01' : '1'}
          placeholder={now === null || now === undefined ? 'Unlimited now' : `Now ${now}`}
          className={`${field} tabular-nums`}
        />
      </div>
      <div>
        <label htmlFor="expires_at" className={labelCls}>
          Expires <span className="text-ink-3">(optional)</span>
        </label>
        <input id="expires_at" name="expires_at" type="date" min={tomorrow} className={field} />
      </div>
      <div className="md:col-span-3">
        <label htmlFor="reason" className={labelCls}>
          Reason <span className="text-ink-3">(saved in the audit log)</span>
        </label>
        <input
          id="reason"
          name="reason"
          required
          minLength={3}
          maxLength={500}
          placeholder="e.g. Pilot customer, agreed on sales call 4 Dec"
          className={field}
        />
      </div>
      <div className="flex items-center gap-3 md:col-span-3">
        <button type="submit" disabled={pending} className="btn btn-solid">
          {pending ? 'Saving…' : 'Save override'}
        </button>
        <p
          role="status"
          aria-live="polite"
          className={`text-[13px] ${state.error ? 'text-danger' : 'text-success'}`}
        >
          {state.error ?? (state.ok ? 'Saved. The new limit applies immediately.' : '')}
        </p>
      </div>
    </form>
  )
}
