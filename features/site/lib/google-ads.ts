import { CONSENT_COOKIE, CONSENT_STORAGE_KEY } from '@/features/site/lib/stores/consent-store'

/** Google Ads account (conversion ID) for signalor.ai. */
export const GOOGLE_ADS_ID = 'AW-18595040266'

/** The "Sign-up" conversion action in Google Ads: a new account was created. */
const SIGN_UP_CONVERSION = {
  send_to: `${GOOGLE_ADS_ID}/BRbUCJqX7swdEIqY56JF`,
  value: 1.0,
  currency: 'INR',
} as const

/** An account this young reaching onboarding has just signed up (not an old one adding a brand). */
export const FRESH_SIGN_UP_MS = 60 * 60 * 1000

/** Where we remember a user's sign-up was reported, so a reload never counts it twice. */
export function signUpReportedKey(userId: string): string {
  return `signalor-signup-reported:${userId}`
}

/** True when an account created at `createdAt` is a new sign-up as of `now`. */
export function isFreshSignUp(createdAt: string | Date | null | undefined, now: number): boolean {
  if (!createdAt) return false
  const at = new Date(createdAt).getTime()
  if (Number.isNaN(at)) return false
  return now - at >= 0 && now - at <= FRESH_SIGN_UP_MS
}

/** True once gtag.js has loaded the Google Ads tag, so a conversion sent now is not dropped. */
export function adsTagReady(): boolean {
  if (typeof window === 'undefined') return false
  const loaded = (window as unknown as { google_tag_manager?: Record<string, unknown> })
    .google_tag_manager
  return Boolean(loaded?.[GOOGLE_ADS_ID])
}

const ADS_READY_POLL_MS = 250
const ADS_READY_GIVE_UP_MS = 15_000

/**
 * Runs `send` once the Ads tag has loaded; gives up quietly if it never does
 * (e.g. blocked by the browser). Returns a function that cancels the wait.
 */
export function whenAdsReady(send: () => void): () => void {
  const startedAt = Date.now()
  const timer = window.setInterval(() => {
    if (adsTagReady()) {
      window.clearInterval(timer)
      send()
    } else if (Date.now() - startedAt > ADS_READY_GIVE_UP_MS) {
      window.clearInterval(timer)
    }
  }, ADS_READY_POLL_MS)
  return () => window.clearInterval(timer)
}

/** Reports one "Sign-up" conversion. Never pass personal data here. */
export function reportSignUpConversion(): void {
  if (typeof window === 'undefined') return
  window.gtag?.('event', 'conversion', { ...SIGN_UP_CONVERSION })
}

/** The "Purchase" conversion action in Google Ads: a subscription payment was confirmed. */
const PURCHASE_CONVERSION_SEND_TO = `${GOOGLE_ADS_ID}/IUHdCPSiqtEdEIqY56JF`

export interface PurchaseConversion {
  value: number
  currency: string
  /** Unique per payment; Google Ads uses it to drop duplicate conversions. */
  transactionId: string
}

/** Reports one "Purchase" conversion. Never pass personal data here. */
export function reportPurchaseConversion({
  value,
  currency,
  transactionId,
}: PurchaseConversion): void {
  if (typeof window === 'undefined') return
  window.gtag?.('event', 'conversion', {
    send_to: PURCHASE_CONVERSION_SEND_TO,
    value,
    currency,
    transaction_id: transactionId,
  })
}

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
 * 3. turns on URL passthrough, so while storage is denied an ad click id still
 *    travels in links instead of a cookie and the click can be matched to a sign-up;
 * 4. applies a choice saved on an earlier visit straight away (this site's own copy,
 *    else the cookie shared across signalor.ai sites), so a returning visitor's
 *    first page view is already sent with their consent.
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
  w.gtag('set', 'url_passthrough', true);
  try {
    var raw = w.localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)});
    if (!raw && w.document) {
      var hit = String(w.document.cookie || '').match(/(?:^|; )${CONSENT_COOKIE}=([^;]*)/);
      raw = hit ? decodeURIComponent(hit[1]) : null;
    }
    var saved = JSON.parse(raw || 'null');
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
