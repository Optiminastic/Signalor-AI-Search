'use client'

import { useActionState, type ReactNode } from 'react'

import { createVendorRequestAction, type ShareState } from '@/features/admin/lib/actions'
import type { VendorRequestList } from '@/features/admin/lib/types'

import { ShareResult } from './ShareResult'

function OrderPicker({ data }: { data: VendorRequestList }): ReactNode {
  return (
    <fieldset className="border-line-soft max-h-[360px] overflow-auto rounded-[18px] border">
      <legend className="sr-only">Orders to include</legend>
      {data.open_orders.map(o => (
        <label
          key={o.id}
          className="border-line-soft hover:bg-fog flex cursor-pointer items-start gap-3 border-t px-4 py-2.5 text-[13px] first:border-t-0"
        >
          <input type="checkbox" name="order" value={o.id} defaultChecked className="mt-1" />
          <span className="min-w-0">
            <span className="text-ink block font-medium">
              #{o.id} · {o.domain} <span className="text-ink-3 font-normal">({o.link_type})</span>
            </span>
            <span className="text-ink-2 block truncate">
              Link to {o.target_url} · anchor &ldquo;{o.anchor_text}&rdquo;
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}

function EmailFields({ data }: { data: VendorRequestList }): ReactNode {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="space-y-1 text-[13px]">
        <span className="text-ink-2">Vendor email</span>
        <input
          name="contact_email"
          type="email"
          defaultValue={data.contact_email}
          className="field"
        />
      </label>
      <label className="flex items-center gap-2 self-end pb-2 text-[13px]">
        <input type="checkbox" name="send_email" disabled={!data.email_configured} />
        <span className={data.email_configured ? 'text-ink' : 'text-ink-3'}>
          Email it to the vendor
          {data.email_configured ? '' : " (email isn't set up yet, copy the link instead)"}
        </span>
      </label>
    </div>
  )
}

export function NewRequestForm({
  slug,
  data,
}: {
  slug: string
  data: VendorRequestList
}): ReactNode {
  const [state, submit, pending] = useActionState<ShareState, FormData>(
    createVendorRequestAction.bind(null, slug),
    { error: null },
  )
  if (state.ok && state.link) return <ShareResult link={state.link} emailed={state.emailed} />
  return (
    <form action={submit} className="space-y-4">
      <OrderPicker data={data} />
      <label className="block space-y-1 text-[13px]">
        <span className="text-ink-2">Message to the vendor (optional)</span>
        <textarea
          name="message"
          rows={3}
          maxLength={2000}
          className="field"
          placeholder="Please add the live links by Friday."
        />
      </label>
      <label className="block w-[200px] space-y-1 text-[13px]">
        <span className="text-ink-2">Due date (optional)</span>
        <input name="due_on" type="date" className="field" />
      </label>
      <EmailFields data={data} />
      {state.error ? (
        <p role="alert" className="text-danger text-[13px]">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn btn-solid">
        {pending ? 'Creating…' : 'Create request'}
      </button>
    </form>
  )
}
