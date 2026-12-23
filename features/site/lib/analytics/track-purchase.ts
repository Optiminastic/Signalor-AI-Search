import { getSubscriptionStatus } from '@/features/site/lib/api/payments'
import { reportPurchaseConversion, whenAdsReady } from '@/features/site/lib/google-ads'

const TRACKED_KEY_PREFIX = 'signalor-purchase-tracked:'
/** Plan prices are defined in GBP on the backend (`price_gbp`). */
const PURCHASE_CURRENCY = 'GBP'

interface TrackPurchaseOptions {
  email: string
  /** Dodo subscription id from the checkout return URL; used as transaction_id. */
  subscriptionId: string
}

/**
 * Stand-in transaction id when the return URL has no subscription id: a
 * SHA-256 of the email, so the same customer still de-duplicates but Google
 * never receives the email itself (Ads policy forbids personal data here).
 */
export async function fallbackTransactionId(email: string): Promise<string> {
  const bytes = new TextEncoder().encode(email.trim().toLowerCase())
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
  return `user:${hex.slice(0, 32)}`
}

function wasAlreadyTracked(key: string): boolean {
  try {
    return localStorage.getItem(key) !== null
  } catch {
    return false
  }
}

function markTracked(key: string): void {
  try {
    localStorage.setItem(key, new Date().toISOString())
  } catch {
    /* storage unavailable: worst case the conversion is sent again on refresh */
  }
}

/**
 * Report the Google Ads "Purchase" conversion once per subscription, after
 * checkout is confirmed. Consent Mode (set up by `GoogleAdsTag`) decides what
 * Google may store. Never throws: tracking must not break checkout.
 */
export async function trackPurchase({
  email,
  subscriptionId,
}: TrackPurchaseOptions): Promise<void> {
  try {
    const transactionId = subscriptionId || (await fallbackTransactionId(email))
    const storageKey = `${TRACKED_KEY_PREFIX}${transactionId}`
    if (wasAlreadyTracked(storageKey)) return
    const status = await getSubscriptionStatus(email)
    whenAdsReady(() => {
      markTracked(storageKey)
      reportPurchaseConversion({
        value: status.limits.price_gbp,
        currency: PURCHASE_CURRENCY,
        transactionId,
      })
    })
  } catch {
    /* swallow: a failed lookup must not block the post-payment flow */
  }
}
