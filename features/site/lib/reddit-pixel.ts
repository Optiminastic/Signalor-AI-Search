import { useConsentStore } from '@/features/site/lib/stores/consent-store'
import { env } from '@/lib/env'

/**
 * The Reddit Pixel: tells Reddit Ads which visits, sign-ups, leads and purchases followed an ad.
 *
 * Dormant until NEXT_PUBLIC_REDDIT_PIXEL_ID is set, and even then nothing loads or is sent
 * before the visitor accepts marketing cookies. Never pass personal data (a name, an email)
 * in an event: ids must be opaque.
 */

export const REDDIT_PIXEL_ID = (env.NEXT_PUBLIC_REDDIT_PIXEL_ID ?? '').trim()
const PIXEL_SCRIPT_URL = 'https://www.redditstatic.com/ads/pixel.js'

export type RedditEvent = 'PageVisit' | 'SignUp' | 'Lead' | 'Purchase'

export interface RedditEventData {
  /** Reddit counts two events with the same id once, so a reload cannot double a conversion. */
  conversionId?: string
  value?: number
  currency?: string
  itemCount?: number
}

type RedditCall = ['init', string] | ['track', RedditEvent, RedditEventData?]

interface RedditQueue {
  (...call: RedditCall): void
  /** Set by Reddit's script once it has loaded; until then calls wait in `callQueue`. */
  sendEvent?: (...call: RedditCall) => void
  callQueue: RedditCall[]
}

declare global {
  interface Window {
    rdt?: RedditQueue
  }
}

let started = false

/** Reddit's own loader: calls made before its script arrives are kept and sent once it has. */
function installQueue(): RedditQueue {
  const queue: RedditQueue = Object.assign(
    (...call: RedditCall): void => {
      if (queue.sendEvent) queue.sendEvent(...call)
      else queue.callQueue.push(call)
    },
    { callQueue: [] as RedditCall[] },
  )
  window.rdt = queue
  const script = document.createElement('script')
  script.src = PIXEL_SCRIPT_URL
  script.async = true
  document.head.appendChild(script)
  return queue
}

function marketingAllowed(): boolean {
  return useConsentStore.getState().marketing
}

/**
 * Start the pixel, once. Returns whether it is running, so a caller knows if an event will go.
 * Does nothing without a pixel id or without the visitor's consent.
 */
export function startRedditPixel(pixelId: string = REDDIT_PIXEL_ID): boolean {
  if (typeof window === 'undefined' || !pixelId || !marketingAllowed()) return false
  if (started) return true
  started = true
  const queue = window.rdt ?? installQueue()
  queue('init', pixelId)
  return true
}

/** Send one event. Dropped when the pixel is not running or consent has been withdrawn. */
export function trackRedditEvent(event: RedditEvent, data?: RedditEventData): void {
  if (typeof window === 'undefined' || !started || !marketingAllowed()) return
  if (data) window.rdt?.('track', event, data)
  else window.rdt?.('track', event)
}

/** A sign-up, counted once per account. The id is the account's opaque id, never an email. */
export function trackRedditSignUp(userId: string): void {
  trackRedditEvent('SignUp', { conversionId: `signup:${userId}` })
}

interface RedditPurchase {
  value: number
  currency: string
  transactionId: string
}

/** A confirmed payment, with what was charged. Counted once per transaction. */
export function trackRedditPurchase({ value, currency, transactionId }: RedditPurchase): void {
  trackRedditEvent('Purchase', { value, currency, conversionId: transactionId, itemCount: 1 })
}

/** For tests: forget that the pixel was started. */
export function resetRedditPixelForTests(): void {
  started = false
}
