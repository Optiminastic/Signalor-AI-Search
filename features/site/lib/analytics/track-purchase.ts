import { getSubscriptionStatus } from '@/features/site/lib/api/payments'

const TRACKED_KEY_PREFIX = 'signalor-purchase-tracked:'
/** Plan prices are defined in GBP on the backend (`price_gbp`). */
const PURCHASE_CURRENCY = 'GBP'

interface DataLayerWindow extends Window {
  dataLayer?: Record<string, unknown>[]
}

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
    /* storage unavailable: worst case the event fires again on refresh */
  }
}

/**
 * Push a GA4-standard `purchase` event to the GTM dataLayer once per
 * subscription. GTM decides which tags (GA4 key event, Google Ads conversion)
 * fire and enforces consent. Never throws: tracking must not break checkout.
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
    const w = window as DataLayerWindow
    w.dataLayer = w.dataLayer || []
    w.dataLayer.push({
      event: 'purchase',
      ecommerce: {
        transaction_id: transactionId,
        value: status.limits.price_gbp,
        currency: PURCHASE_CURRENCY,
        items: [
          {
            item_id: status.plan,
            item_name: status.plan_label,
            price: status.limits.price_gbp,
            quantity: 1,
          },
        ],
      },
    })
    markTracked(storageKey)
  } catch {
    /* swallow: a failed status lookup must not block the post-payment flow */
  }
}
