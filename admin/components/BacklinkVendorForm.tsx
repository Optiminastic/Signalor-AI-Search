'use client'

import { Plus, X } from 'lucide-react'
import { startTransition, useActionState, useState, type ReactNode } from 'react'

import { createBacklinkVendorAction, type FormState } from '@/lib/actions'

import { BacklinkDomainFields } from './BacklinkDomainFields'

const labelCls = 'mb-1 block text-[12px] text-ink-2'

/** Onboard a vendor and, optionally, its first domains, saved together. */
export function BacklinkVendorForm(): ReactNode {
  const [state, action, pending] = useActionState<FormState, FormData>(createBacklinkVendorAction, { error: null })
  const [rows, setRows] = useState<number[]>([1])
  const [next, setNext] = useState(2)

  return (
    <form
      // Submitted by hand: a form action makes React clear every field afterwards, even when the server says no.
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
      className="space-y-5"
    >
      <input type="hidden" name="rows" value={rows.join(',')} />

      <section className="space-y-3 rounded-[22px] border border-line bg-card p-5">
        <h2 className="text-[15px] font-semibold text-ink">Vendor</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="display_name" className={labelCls}>Name</label>
            <input id="display_name" name="display_name" required minLength={2} maxLength={120} placeholder="Link Kings" autoComplete="off" className="field" />
          </div>
          <div>
            <label htmlFor="homepage_url" className={labelCls}>Website <span className="text-ink-3">(optional)</span></label>
            <input id="homepage_url" name="homepage_url" type="url" maxLength={500} placeholder="https://linkkings.io" className="field" />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="notes" className={labelCls}>Notes <span className="text-ink-3">(optional: contact, payment terms)</span></label>
            <textarea id="notes" name="notes" rows={2} maxLength={2000} className="field min-h-[64px] resize-y py-2" />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">Domains</h2>
          <p className="text-[13px] text-ink-2">The sites this vendor sells links on. Optional here: you can add them later from the vendor&apos;s page.</p>
        </div>
        {rows.map((r, i) => (
          <fieldset key={r} aria-label={`Domain ${i + 1}`} className="space-y-3 rounded-[22px] border border-line bg-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-medium text-ink">Domain {i + 1}</h3>
              <button type="button" onClick={() => setRows(rows.filter((x) => x !== r))} className="btn btn-sm" aria-label={`Remove domain ${i + 1}`}>
                <X size={13} strokeWidth={1.8} aria-hidden="true" />Remove
              </button>
            </div>
            <BacklinkDomainFields prefix={`d${r}_`} />
          </fieldset>
        ))}
        {rows.length < 50 ? (
          <button
            type="button"
            onClick={() => {
              setRows([...rows, next])
              setNext(next + 1)
            }}
            className="btn"
          >
            <Plus size={14} strokeWidth={1.8} aria-hidden="true" />{rows.length ? 'Add another domain' : 'Add a domain'}
          </button>
        ) : null}
      </section>

      <div className="flex flex-wrap items-center gap-3 border-t border-line-soft pt-4">
        <button type="submit" disabled={pending} className="btn btn-solid">
          {pending ? 'Saving…' : `Add vendor${rows.length ? ` and ${rows.length} ${rows.length === 1 ? 'domain' : 'domains'}` : ''}`}
        </button>
        <p className="text-[12px] text-ink-3">The vendor starts off, hidden from customers.</p>
        {state.error ? <p role="alert" className="w-full text-[13px] text-danger">{state.error}</p> : null}
      </div>
    </form>
  )
}
