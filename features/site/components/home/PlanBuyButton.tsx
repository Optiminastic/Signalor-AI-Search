'use client'

import { useState } from 'react'

import { HOME_OUTLINE_BUTTON } from '@/features/site/components/home/home-styles'
import { checkoutPlanKey } from '@/features/site/components/pricing/plan-sale'
import type { PlanConfig } from '@/features/site/components/pricing/plans'
import { createCheckoutSession } from '@/features/site/lib/api/payments'
import { useSession } from '@/features/site/lib/auth-client'
import { cn } from '@/lib/utils'

/** Where someone who is not signed in goes first, and back to the plans afterwards. */
const SIGN_IN_THEN_PLANS = '/sign-in?callbackUrl=%2Fpricing'

interface PlanBuyButtonProps {
  plan: PlanConfig
  label: string
  /** The look on the photo card (white) or the plain one. */
  className: string
}

/** Starts Dodo checkout for a plan that is on sale, in the currency its price is shown in. */
export function PlanBuyButton({ plan, label, className }: PlanBuyButtonProps): JSX.Element {
  const { data: session } = useSession()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function start(): Promise<void> {
    const email = session?.user?.email
    if (!email) {
      window.location.assign(SIGN_IN_THEN_PLANS)
      return
    }
    setBusy(true)
    setError('')
    try {
      const { checkout_url: url } = await createCheckoutSession(email, checkoutPlanKey(plan), {
        currency: plan.currency,
      })
      window.location.assign(url)
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'We could not start checkout. Please try again.',
      )
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void start()}
        disabled={busy}
        className={cn(className || HOME_OUTLINE_BUTTON, 'w-full disabled:opacity-60')}
      >
        {busy ? 'Opening checkout...' : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-[12.5px] text-red-600">
          {error}
        </p>
      )}
    </>
  )
}
