import { CONSENT_STORAGE_KEY } from '@/features/site/lib/stores/consent-store'

/** Google Ads account (conversion ID) for signalor.ai. */
export const GOOGLE_ADS_ID = 'AW-18595040266'

/** The "Submit lead form" conversion action in Google Ads. */
const LEAD_CONVERSION = {
  send_to: `${GOOGLE_ADS_ID}/WsBPCLDJ08cdEIqY56JF`,
  value: 1.0,
  currency: 'INR',
} as const

type ConsentValue = 'granted' | 'denied'

export type ConsentModeState = {
  ad_storage: ConsentValue
  ad_user_data: ConsentValue
  ad_personalization: ConsentValue
  analytics_storage: ConsentValue
}

/** Google Consent Mode v2 values for the visitor's cookie choices. */
export function consentUpdate(choice: {
  marketing: boolean
  analytics: boolean
}): ConsentModeState {
  const ads: ConsentValue = choice.marketing ? 'granted' : 'denied'
  return {
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
    analytics_storage: choice.analytics ? 'granted' : 'denied',
  }
}

/**
 * Reports one "Submit lead form" conversion to Google Ads.
 *
 * Sent whatever the visitor chose: Consent Mode (set up by `GoogleAdsTag`)
 * decides what Google may store. Without consent it is a cookieless ping.
 * A no-op before the tag has loaded. Never pass personal data here.
 */
export function reportLeadConversion(): void {
  if (typeof window === 'undefined') return
  window.gtag?.('event', 'conversion', { ...LEAD_CONVERSION })
}

/** How long tags wait for a consent update before sending, in ms (Google's recommended range). */
const CONSENT_WAIT_MS = 500

/**
 * The first script on every page. It runs before GTM, GA and the Ads tag, so
 * Google always sees a consent default before any hit:
 * 1. defines `dataLayer` and `gtag` once, and the single `gtag('js')`;
 * 2. sets every consent type to denied by default;
 * 3. applies a choice saved on an earlier visit straight away, so a returning
 *    visitor's first page view is already sent with their consent.
 * Only `window.*` globals are used, so it can be tested with a fake window.
 */
export function consentBootstrapScript(): string {
  const denied = JSON.stringify({
    ...consentUpdate({ marketing: false, analytics: false }),
    wait_for_update: CONSENT_WAIT_MS,
  })
  return `(function(w){
  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || function(){ w.dataLayer.push(arguments); };
  w.gtag('consent', 'default', ${denied});
  try {
    var saved = JSON.parse(w.localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)}) || 'null');
    if (saved && saved.decidedAt) {
      var ads = saved.marketing ? 'granted' : 'denied';
      w.gtag('consent', 'update', {
        ad_storage: ads, ad_user_data: ads, ad_personalization: ads,
        analytics_storage: saved.analytics ? 'granted' : 'denied'
      });
    }
  } catch (e) {}
  w.gtag('js', new Date());
})(window);`
}
