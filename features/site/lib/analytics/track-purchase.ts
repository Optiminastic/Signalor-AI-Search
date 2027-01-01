import { getSubscriptionStatus, type CheckoutPurchase } from '@/features/site/lib/api/payments'
import { reportPurchaseConversion, whenAdsReady } from '@/features/site/lib/google-ads'
import { trackRedditPurchase } from '@/features/site/lib/reddit-pixel'
import { trackXPurchase } from '@/features/site/lib/x-pixel'

const TRACKED_KEY_PREFIX = 'signalor-purchase-tracked:'
/** Plan prices are defined in GBP on the backend (`price_gbp`). */
const PURCHASE_CURRENCY = 'GBP'

interface TrackPurchaseOptions {
  email: string
  /** Dodo subscription id from the checkout return URL; used as transaction_id. */
  subscriptionId: string
  /** What verify-checkout reported about this checkout, when it knew. */
  purchase?: CheckoutPurchase
}

interface ConversionValue {
  value: number
  currency: string
}

/**
 * The amount to report: what the checkout really charged (with quantity, tax,
 * discount and the customer's currency) when the backend knows it, otherwise
 * the plan's GBP list price.
 */
export function purchaseValue(
  purchase: CheckoutPurchase | undefined,
  listPriceGbp: number,
): ConversionValue {
  if (purchase?.value && purchase.value > 0 && purchase.currency) {
    return { value: purchase.value, currency: purchase.currency.toUpperCase() }
  }
  return { value: listPriceGbp, currency: PURCHASE_CURRENCY }
}

/** The GBP list price, looked up only when the real charged amount is unknown. */
async function listPriceGbp(email: string, purchase?: CheckoutPurchase): Promise<number> {
  // Unused by `purchaseValue` when the charged amount is known, so skip the request.
  if (purchase?.value && purchase.currency) return 0
  return (await getSubscriptionStatus(email)).limits.price_gbp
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
 * checkout is confirmed. A free trial is not a purchase (nothing was charged),
 * so it is not reported. Consent Mode (set up by `GoogleAdsTag`) decides what
 * Google may store. Never throws: tracking must not break checkout.
 */
export async function trackPurchase({
  email,
  subscriptionId,
  purchase,
}: TrackPurchaseOptions): Promise<void> {
  if (purchase?.trial) return
  try {
    const transactionId =
      purchase?.transaction_id || subscriptionId || (await fallbackTransactionId(email))
    const storageKey = `${TRACKED_KEY_PREFIX}${transactionId}`
    if (wasAlreadyTracked(storageKey)) return
    const amount = purchaseValue(purchase, await listPriceGbp(email, purchase))
    whenAdsReady(() => {
      markTracked(storageKey)
      reportPurchaseConversion({ ...amount, transactionId })
      trackRedditPurchase({ ...amount, transactionId })
      trackXPurchase({ ...amount, transactionId })
    })
  } catch {
    /* swallow: a failed lookup must not block the post-payment flow */
  }
}
