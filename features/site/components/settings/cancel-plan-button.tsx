'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { cancelSubscription, type SubscriptionStatus } from '@/features/site/lib/api/payments'
import { cancelPrompt } from '@/features/site/lib/trial-copy'

/** The parts of a subscription that decide whether and how it can be cancelled. */
type CancellableSubscription = Pick<
  SubscriptionStatus,
  'status' | 'cancel_at_period_end' | 'current_period_end'
>

interface CancelPlanButtonProps {
  sub: CancellableSubscription
  /** Formatted date access ends, or null when the period end is unknown. */
  endDate: string | null
}

const GENERIC_ERROR =
  'We could not cancel right now. Please try again, or email support@signalor.ai.'
const SECONDARY_BUTTON =
  'border-border text-foreground hover:bg-muted/60 inline-flex items-center rounded-md border px-4 py-2 text-xs font-semibold disabled:opacity-60'

/** Only Dodo-managed subscriptions that are running and not already cancelled. */
function canCancel(sub: CancellableSubscription): boolean {
  const running = sub.status === 'active' || sub.status === 'trialing'
  return running && !sub.cancel_at_period_end && Boolean(sub.current_period_end)
}

/** The server writes the message for a failed cancel; anything else gets generic copy. */
function errorMessage(err: unknown): string {
  const serverMessage = (err as { response?: { data?: { error?: unknown } } })?.response?.data
    ?.error
  return typeof serverMessage === 'string' && serverMessage ? serverMessage : GENERIC_ERROR
}

export function CancelPlanButton({ sub, endDate }: CancelPlanButtonProps): JSX.Element | null {
  const [confirming, setConfirming] = useState(false)
  const queryClient = useQueryClient()
  const cancel = useMutation({
    mutationFn: cancelSubscription,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings', 'subscription'] }),
  })

  if (!canCancel(sub)) return null

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`${SECONDARY_BUTTON} mt-3`}
      >
        {sub.status === 'trialing' ? 'Cancel free trial' : 'Cancel plan'}
      </button>
    )
  }

  return (
    <div className="mt-3 max-w-md space-y-2" role="alert">
      <p className="text-foreground text-xs">{cancelPrompt(sub, endDate)}</p>
      {cancel.isError ? (
        <p className="text-destructive text-xs">{errorMessage(cancel.error)}</p>
      ) : null}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => cancel.mutate()}
          disabled={cancel.isPending}
          className="bg-destructive inline-flex items-center rounded-md px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {cancel.isPending ? 'Cancelling…' : 'Yes, cancel'}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={cancel.isPending}
          className={SECONDARY_BUTTON}
        >
          Keep my plan
        </button>
      </div>
    </div>
  )
}
