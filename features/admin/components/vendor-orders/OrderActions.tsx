'use client'

import { useActionState, type ReactNode } from 'react'

import {
  recordOrderOutcomeAction,
  sendOrderAction,
  type FormState,
} from '@/features/admin/lib/actions'
import type { WaitingOrder } from '@/features/admin/lib/types'

interface OrderActionsProps {
  slug: string
  order: WaitingOrder
}

function SendButton({ slug, order }: OrderActionsProps): ReactNode {
  const [state, submit, pending] = useActionState<FormState, FormData>(
    sendOrderAction.bind(null, slug, order.id),
    { error: null },
  )
  return (
    <form action={submit} className="flex flex-col items-end gap-1">
      <button type="submit" disabled={pending} className="btn btn-sm btn-solid">
        {pending ? 'Sending…' : 'Send to vendor'}
      </button>
      {state.error ? (
        <span role="alert" className="text-danger text-[12px]">
          {state.error}
        </span>
      ) : null}
    </form>
  )
}

function OutcomeForm({ slug, order }: OrderActionsProps): ReactNode {
  const [state, submit, pending] = useActionState<FormState, FormData>(
    recordOrderOutcomeAction.bind(null, slug, order.id),
    { error: null },
  )
  return (
    <form action={submit} className="flex flex-wrap items-center justify-end gap-2 text-[12px]">
      <input
        name="provider_order_id"
        placeholder="Vendor's order id"
        aria-label="Vendor's order id"
        className="field w-[150px]"
      />
      <button type="submit" name="outcome" value="placed" disabled={pending} className="btn btn-sm">
        It went through
      </button>
      <button
        type="submit"
        name="outcome"
        value="not_placed"
        disabled={pending}
        className="btn btn-sm"
      >
        Not placed
      </button>
      {state.error ? (
        <span role="alert" className="text-danger w-full text-right">
          {state.error}
        </span>
      ) : null}
    </form>
  )
}

/** Send a ready order, or, after an unclear send, record what the vendor did. */
export function OrderActions({ slug, order }: OrderActionsProps): ReactNode {
  return order.state === 'unclear' ? (
    <OutcomeForm slug={slug} order={order} />
  ) : (
    <SendButton slug={slug} order={order} />
  )
}
