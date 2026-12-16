type GtmEventParams = Record<string, string | number | boolean | undefined>

interface Gtag {
  (command: 'event', eventName: string, params?: GtmEventParams): void
  /** Google Consent Mode v2: 'default' before tags fire, 'update' on a choice. */
  (command: 'consent', action: 'default' | 'update', state: Record<string, string>): void
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
  }
}

/**
 * Sends a marketing event to Google Analytics.
 *
 * - Pushes `{ event, ...params }` onto `window.dataLayer`, the standard shape a
 *   tag manager reads, should one be added to the site again. No GTM container
 *   is loaded today: it loaded the Google Ads tag a second time, which sent
 *   every conversion twice.
 * - Calls `gtag('event', ...)` so the event reaches GA4 (when the visitor has
 *   accepted analytics) without extra setup.
 *
 * Never pass personal data (names, emails) in `params`.
 */
export function trackGtmEvent(eventName: string, params: GtmEventParams = {}): void {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push({ event: eventName, ...params })
  window.gtag?.('event', eventName, params)
}
