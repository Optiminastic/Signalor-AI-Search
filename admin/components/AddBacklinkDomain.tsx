'use client'

import { Plus } from 'lucide-react'
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from 'react'

import { addBacklinkDomainAction, type DomainFormState } from '@/lib/actions'

import { BacklinkDomainFields } from './BacklinkDomainFields'

/** "Add domain" button that opens a small form for one domain on this vendor. */
export function AddBacklinkDomain({ vendor, vendorName, skuRequired }: { vendor: string; vendorName: string; skuRequired: boolean }): ReactNode {
  const [open, setOpen] = useState(false)
  const [state, action, pending] = useActionState<DomainFormState, FormData>(addBacklinkDomainAction.bind(null, vendor), { error: null })
  const form = useRef<HTMLFormElement>(null)

  // Clear the fields after a successful add so the next domain starts fresh; keep them on an error.
  useEffect(() => {
    if (state.ok) form.current?.reset()
  }, [state])

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn">
        <Plus size={14} strokeWidth={1.8} aria-hidden="true" />Add domain
      </button>
    )
  }

  return (
    <form
      ref={form}
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
      className="w-full space-y-4 rounded-[22px] border border-line bg-card p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[15px] font-semibold text-ink">Add a domain to {vendorName}</h3>
        {skuRequired ? (
          <p className="text-[12px] text-ink-3">Orders for {vendorName} go through its integration, so its listing ID is needed.</p>
        ) : null}
      </div>
      <BacklinkDomainFields skuRequired={skuRequired} vendorName={vendorName} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-solid">{pending ? 'Adding…' : 'Add domain'}</button>
        <button type="button" onClick={() => setOpen(false)} className="btn">Close</button>
        <p role="status" aria-live="polite" className={`text-[13px] ${state.error ? 'text-danger' : 'text-success'}`}>
          {state.error ?? (state.ok ? `Added ${state.added}. Add another or close.` : '')}
        </p>
      </div>
    </form>
  )
}
