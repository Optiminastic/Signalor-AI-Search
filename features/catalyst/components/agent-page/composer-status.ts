/** The composer status line's wording. Pure. */

/** "GSC and Bing Webmaster connected", "Gmail, GSC and Hunter connected". */
export function connectedText(labels: string[]): string {
  if (labels.length === 0) return 'No tools connected yet'
  if (labels.length === 1) return `${labels[0]} connected`
  const head = labels.slice(0, -1).join(', ')
  return `${head} and ${labels[labels.length - 1]} connected`
}

/** Logos in public/logos for the connections that have one. */
const LOGOS: Record<string, string> = {
  search_console: '/logos/search-console.svg',
  bing: '/logos/bing.svg',
  gmail: '/logos/gmail.svg',
  buffer: '/logos/buffer.png',
  hunter: '/logos/hunter.png',
  apollo: '/logos/apollo.png',
  wordpress: '/logos/wordpress.svg',
  github: '/github-logo-icon.jpg',
}

/** Apps connected through the integration service; their logos come from its logo host. */
const APP_LOGO_HOST = 'https://logos.composio.dev/api'
const APPS = new Set([
  'webflow',
  'notion',
  'googledocs',
  'googlesheets',
  'hubspot',
  'linkedin',
  'airtable',
  'googleanalytics',
  'shopify',
])

/** The logo for a connection: one of ours, an app's from the logo host, or none. */
export function logoFor(key: string): string | null {
  if (LOGOS[key]) return LOGOS[key]
  return APPS.has(key) ? `${APP_LOGO_HOST}/${key}` : null
}
