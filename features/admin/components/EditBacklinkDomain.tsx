'use client'

import { X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { startTransition, useActionState, useEffect, useRef, type ReactNode } from 'react'

import { updateBacklinkDomainAction, type DomainFormState } from '@/features/admin/lib/actions'
import type { BacklinkDomain } from '@/features/admin/lib/types'

import { BacklinkDomainFields, type DomainDefaults } from './BacklinkDomainFields'

type Props = {
  vendor: string
  vendorName: string
  skuRequired: boolean
  domain: BacklinkDomain
  closeHref: string
}

const str = (v: number | string | null | undefined): string | undefined =>
  v === null || v === undefined || v === '' ? undefined : String(v)

/**
 * The domain form in a pop-up, filled with the domain's current values;
 * saving replaces them. The page opens it with ?edit=<id>, so closing it
 * (Cancel, Esc, a click outside) drops that from the URL.
 */
export function EditBacklinkDomain({
  vendor,
  vendorName,
  skuRequired,
  domain: d,
  closeHref,
}: Props): ReactNode {
  const [state, action, pending] = useActionState<DomainFormState, FormData>(
    updateBacklinkDomainAction.bind(null, vendor, d.id),
    { error: null },
  )
  const dialog = useRef<HTMLDialogElement>(null)
  const router = useRouter()

  useEffect(() => {
    const el = dialog.current
    if (el && !el.open) el.showModal()
  }, [])

  const close = (): void => dialog.current?.close()

  const defaults: DomainDefaults = {
    domain: d.domain,
    link_rel: d.link_rel,
    domain_type: d.domain_type ?? '',
    domain_authority: str(d.domain_authority),
    domain_rank: str(d.domain_rank),
    spam_score: d.spam_score === null ? 'N/A' : str(d.spam_score),
    monthly_traffic: str(d.monthly_traffic),
    country: d.country || undefined,
    lead_time_days: str(d.lead_time_days),
    wholesale: str(d.wholesale),
    currency: d.currency,
    niche_tags: d.niche_tags.join(', '),
    sku: d.sku || undefined,
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="edit-domain-title"
      onClose={() => router.replace(closeHref, { scroll: false })}
      onClick={e => {
        if (e.target === e.currentTarget) close() // the backdrop
      }}
      // Keyboard counterpart of the backdrop click (native dialogs also close on Escape).
      onKeyDown={e => {
        if (e.key === 'Escape') close()
      }}
      className="border-line bg-card text-ink backdrop:bg-ink/30 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[960px] overflow-y-auto rounded-[22px] border p-0 shadow-[0_24px_64px_-16px_rgb(0_0_0/0.25)]"
    >
      <form
        onSubmit={e => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          startTransition(() => action(data))
        }}
        className="space-y-4 p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id="edit-domain-title" className="text-ink truncate text-[15px] font-semibold">
              Edit {d.domain}
            </h3>
            <p className="text-ink-3 text-[12px]">
              Past orders keep the price they were placed at.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="text-ink-2 hover:bg-mist hover:text-ink inline-flex size-8 shrink-0 items-center justify-center rounded-full"
          >
            <X size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        <BacklinkDomainFields
          prefix={`e${d.id}_`}
          skuRequired={skuRequired}
          vendorName={vendorName}
          defaults={defaults}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="btn btn-solid">
            {pending ? 'Saving…' : 'Save changes'}
          </button>
          <button type="button" onClick={close} className="btn">
            {state.ok ? 'Done' : 'Cancel'}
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
    </dialog>
  )
}
