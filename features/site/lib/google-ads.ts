import { useConsentStore } from '@/features/site/lib/stores/consent-store'

/** Google Ads account (conversion ID) for signalor.ai. */
export const GOOGLE_ADS_ID = 'AW-18595040266'

/** The "Submit lead form" conversion action in Google Ads. */
const LEAD_CONVERSION = {
  send_to: `${GOOGLE_ADS_ID}/WsBPCLDJ08cdEIqY56JF`,
  value: 1.0,
  currency: 'INR',
} as const

/**
 * Reports one "Submit lead form" conversion to Google Ads.
 *
 * Only fires with marketing consent, the same gate that loads the Ads tag
 * (`GoogleAdsTag`). Without consent, or before the tag has loaded, this is a
 * no-op. Never pass personal data here.
 */
export function reportLeadConversion(): void {
  if (typeof window === 'undefined') return
  if (!useConsentStore.getState().marketing) return
  window.gtag?.('event', 'conversion', { ...LEAD_CONVERSION })
}
