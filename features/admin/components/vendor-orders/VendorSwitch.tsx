'use client'

import { useActionState, type ReactNode } from 'react'

import { setVendorEnabledAction, type FormState } from '@/features/admin/lib/actions'

interface VendorSwitchProps {
  slug: string
  enabled: boolean
}

/** On: customers can buy this vendor's domains. Off: they're hidden. */
export function VendorSwitch({ slug, enabled }: VendorSwitchProps): ReactNode {
  const [state, submit, pending] = useActionState<FormState, FormData>(
    setVendorEnabledAction.bind(null, slug, !enabled),
    { error: null },
  )
  return (
    <form action={submit} className="flex items-center gap-2 text-[13px]">
      <button
        type="submit"
        role="switch"
        aria-checked={enabled}
        aria-label={enabled ? 'Vendor on: switch off' : 'Vendor off: switch on'}
        disabled={pending}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${enabled ? 'bg-[#e04a3d]' : 'bg-neutral-300'}`}
      >
        <span
          className={`inline-block size-4 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-[18px]' : 'translate-x-[2px]'}`}
        />
      </button>
      <span className="text-ink-2">
        {enabled ? 'On · customers can buy' : 'Off · hidden from customers'}
      </span>
      {state.error ? (
        <span role="alert" className="text-danger text-[12px]">
          {state.error}
        </span>
      ) : null}
    </form>
  )
}
