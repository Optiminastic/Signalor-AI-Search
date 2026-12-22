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
  const transactionId = subscriptionId || `email:${email.toLowerCase()}`
  const storageKey = `${TRACKED_KEY_PREFIX}${transactionId}`
  if (wasAlreadyTracked(storageKey)) return

  try {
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
    /* swallow: a failed status lookup must not block the post-payment flow */
  }
}
