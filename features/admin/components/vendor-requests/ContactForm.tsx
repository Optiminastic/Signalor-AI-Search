'use client'

import { useActionState, type ReactNode } from 'react'

import { setVendorContactAction, type FormState } from '@/features/admin/lib/actions'

export function ContactForm({ slug, email }: { slug: string; email: string }): ReactNode {
  const [state, submit, pending] = useActionState<FormState, FormData>(
    setVendorContactAction.bind(null, slug),
    { error: null },
  )
  return (
    <form action={submit} className="flex flex-wrap items-center gap-2 text-[13px]">
      <label htmlFor="vendor-contact" className="text-ink-2">
        Vendor contact email
      </label>
      <input
        id="vendor-contact"
        name="email"
        type="email"
        defaultValue={email}
        placeholder="orders@vendor.com"
        className="field w-[240px]"
      />
      <button type="submit" disabled={pending} className="btn btn-sm">
        {pending ? 'Saving…' : 'Save'}
      </button>
      {state.ok ? <span className="text-success text-[12px]">Saved</span> : null}
      {state.error ? (
        <span role="alert" className="text-danger text-[12px]">
          {state.error}
        </span>
      ) : null}
    </form>
  )
}
