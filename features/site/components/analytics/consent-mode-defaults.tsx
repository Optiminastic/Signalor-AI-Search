import { consentBootstrapScript } from '@/features/site/lib/google-ads'

/**
 * Google Consent Mode defaults, as a plain inline script so it runs while the
 * HTML is parsed: before GTM, Google Analytics and the Google Ads tag load.
 * Render it first in the site layout.
 */
export function ConsentModeDefaults(): JSX.Element {
  return (
    <script
      id="consent-mode-defaults"
      dangerouslySetInnerHTML={{ __html: consentBootstrapScript() }}
    />
  )
}
