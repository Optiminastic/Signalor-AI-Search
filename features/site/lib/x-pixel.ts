import { useConsentStore } from '@/features/site/lib/stores/consent-store'
import { env } from '@/lib/env'

/**
 * The X (Twitter) Pixel: tells X Ads which visits, sign-ups, leads and purchases followed an ad.
 *
 * Dormant until NEXT_PUBLIC_X_PIXEL_ID is set, and even then nothing loads or is sent before the
 * visitor accepts marketing cookies. Never pass personal data (a name, an email) in an event:
 * ids must be opaque.
 */

export const X_PIXEL_ID = (env.NEXT_PUBLIC_X_PIXEL_ID ?? '').trim()
const PIXEL_SCRIPT_URL = 'https://static.ads-twitter.com/uwt.js'
/** The loader version X's own snippet declares; its script reads it. */
const LOADER_VERSION = '1.1'

/** Each conversion is an event created in X Events Manager, which gives it an id (tw-xxxxx-xxxxx). */
const EVENT_IDS = {
  signUp: (env.NEXT_PUBLIC_X_EVENT_SIGN_UP ?? '').trim(),
  lead: (env.NEXT_PUBLIC_X_EVENT_LEAD ?? '').trim(),
  purchase: (env.NEXT_PUBLIC_X_EVENT_PURCHASE ?? '').trim(),
} as const

export type XConversion = keyof typeof EVENT_IDS

export interface XEventData {
  /** X counts two events with the same id once, so a reload cannot double a conversion. */
  conversion_id?: string
  value?: number
  currency?: string
}

type XCall = ['config', string] | ['track', 'PageView'] | ['event', string, XEventData]

interface XQueue {
  (...call: XCall): void
  /** Set by X's script once it has loaded; until then calls wait in `queue`. */
  exe?: (...call: XCall) => void
  queue: XCall[]
  version: string
  /** True keeps X from setting its own first-party cookie, as in the snippet X gives us. */
  dontSetCookie: boolean
}

declare global {
  interface Window {
    twq?: XQueue
  }
}

let started = false

/** X's own loader: calls made before its script arrives are kept and sent once it has. */
function installQueue(): XQueue {
  const queue: XQueue = Object.assign(
    (...call: XCall): void => {
      if (queue.exe) queue.exe(...call)
      else queue.queue.push(call)
    },
    { queue: [] as XCall[], version: LOADER_VERSION, dontSetCookie: true },
  )
  window.twq = queue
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
 * Report a page view, starting the pixel on the first one. Starting it reports that first view
 * itself, so only later views (moving between pages) are sent as their own call.
 * Does nothing without a pixel id or without the visitor's consent.
 */
export function trackXPageView(pixelId: string = X_PIXEL_ID): void {
  if (typeof window === 'undefined' || !pixelId || !marketingAllowed()) return
  if (started) {
    window.twq?.('track', 'PageView')
    return
  }
  started = true
  const queue = window.twq ?? installQueue()
  queue('config', pixelId)
}

/** Send one conversion. Dropped when the pixel is not running or consent has been withdrawn. */
export function trackXConversion(conversion: XConversion, data: XEventData = {}): void {
  const eventId = EVENT_IDS[conversion]
  if (typeof window === 'undefined' || !started || !eventId || !marketingAllowed()) return
  window.twq?.('event', eventId, data)
}

/** A sign-up, counted once per account. The id is the account's opaque id, never an email. */
export function trackXSignUp(userId: string): void {
  trackXConversion('signUp', { conversion_id: `signup:${userId}` })
}

interface XPurchase {
  value: number
  currency: string
  transactionId: string
}

/** A confirmed payment, with what was charged. Counted once per transaction. */
export function trackXPurchase({ value, currency, transactionId }: XPurchase): void {
  trackXConversion('purchase', { value, currency, conversion_id: transactionId })
}

/** For tests: forget that the pixel was started. */
export function resetXPixelForTests(): void {
  started = false
}
