'use client'

import { Plus, Upload } from 'lucide-react'
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from 'react'

import { addBacklinkDomainAction, type DomainFormState } from '@/features/admin/lib/actions'

import { BacklinkDomainFields } from './BacklinkDomainFields'
import { BulkImportDomains } from './BulkImportDomains'

type Props = { vendor: string; vendorName: string; skuRequired: boolean }

/** "Add domain" and "Bulk import" side by side on a vendor's page; the chosen one opens below. */
export function AddBacklinkDomain(props: Props): ReactNode {
  const [open, setOpen] = useState<'one' | 'bulk' | null>(null)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-expanded={open === 'one'}
          onClick={() => setOpen(open === 'one' ? null : 'one')}
          className="btn"
        >
          <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
          Add domain
        </button>
        <button
          type="button"
          aria-expanded={open === 'bulk'}
          onClick={() => setOpen(open === 'bulk' ? null : 'bulk')}
          className="btn"
        >
          <Upload size={14} strokeWidth={1.8} aria-hidden="true" />
          Bulk import
        </button>
      </div>
      {open === 'one' ? <OneDomainForm {...props} onClose={() => setOpen(null)} /> : null}
      {open === 'bulk' ? (
        <BulkImportDomains
          vendor={props.vendor}
          vendorName={props.vendorName}
          skuRequired={props.skuRequired}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  )
}

function OneDomainForm({
  vendor,
  vendorName,
  skuRequired,
  onClose,
}: Props & { onClose: () => void }): ReactNode {
  const [state, action, pending] = useActionState<DomainFormState, FormData>(
    addBacklinkDomainAction.bind(null, vendor),
    { error: null },
  )
  const form = useRef<HTMLFormElement>(null)

  // Clear the fields after a successful add so the next domain starts fresh; keep them on an error.
  useEffect(() => {
    if (state.ok) form.current?.reset()
  }, [state])

  return (
    <form
      ref={form}
      onSubmit={e => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
      className="border-line bg-card w-full space-y-4 rounded-[22px] border p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-ink text-[15px] font-semibold">Add a domain to {vendorName}</h3>
        {skuRequired ? (
          <p className="text-ink-3 text-[12px]">
            Orders for {vendorName} go through its integration, so its listing ID is needed.
          </p>
        ) : null}
      </div>
      <BacklinkDomainFields skuRequired={skuRequired} vendorName={vendorName} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-solid">
          {pending ? 'Adding…' : 'Add domain'}
        </button>
        <button type="button" onClick={onClose} className="btn">
          Close
        </button>
        <p
          role="status"
          aria-live="polite"
          className={`text-[13px] ${state.error ? 'text-danger' : 'text-success'}`}
        >
          {state.error ?? (state.ok ? `Added ${state.added}. Add another or close.` : '')}
        </p>
      </div>
    </form>
  )
}
