/**
 * Ad click ids and campaign tags that must survive the hop from a landing page
 * (get, try or use .signalor.ai) to the sign-up page on the main site.
 *
 * Why it matters: the landing subdomains redirect /sign-up to the main site, and a
 * cookie-consent choice is remembered per site. Without the click id in the URL, a
 * visitor who came from an ad arrives on the main site with nothing tying them to it,
 * and Google Ads cannot attribute their sign-up.
 */
export const AD_PARAMS = [
  // Google Ads click ids (web, iOS app-to-web, web-to-app).
  'gclid',
  'gbraid',
  'wbraid',
  'gad_source',
  'gad_campaignid',
  // Campaign tags read by Google Analytics.
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
] as const

const MAX_VALUE_CHARS = 512

/**
 * `href` with the ad parameters from the page's own query string added. Only the
 * known names are copied, a value already on the link wins, and anything else in
 * the page URL is left behind.
 *
 * @param href a path on this site, e.g. `/sign-up`
 * @param search the page's query string, e.g. `window.location.search`
 */
export function withAdParams(href: string, search: string): string {
  const [path = '', existing = ''] = href.split('?')
  const target = new URLSearchParams(existing)
  const incoming = new URLSearchParams(search)
  for (const name of AD_PARAMS) {
    const value = incoming.get(name)
    if (value && value.length <= MAX_VALUE_CHARS && !target.has(name)) target.set(name, value)
  }
  const query = target.toString()
  return query ? `${path}?${query}` : path
}
