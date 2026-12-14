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
 * Sends a marketing event to Google Tag Manager and Google Analytics.
 *
 * - GTM: pushes `{ event, ...params }` onto `window.dataLayer`, so a GTM
 *   "Custom Event" trigger with the same event name can fire tags. The array
 *   is created if GTM has not loaded yet; GTM replays queued entries on load.
 * - GA4: also calls `gtag('event', ...)` when the consent-gated GA script is
 *   present, so the event shows up in GA without extra GTM setup.
 *
 * Never pass personal data (names, emails) in `params`.
 */
export function trackGtmEvent(eventName: string, params: GtmEventParams = {}): void {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push({ event: eventName, ...params })
  window.gtag?.('event', eventName, params)
}
