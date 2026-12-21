export interface GetNavLink {
  label: string
  href: string
}

/** Hosts that serve the purchase landing page at their root path. */
export const GET_HOSTS = ['get.signalor.ai', 'get.localhost'] as const

/** The public address of the purchase landing page. */
export const GET_SITE_URL = 'https://get.signalor.ai'

/** Internal route the purchase landing page is mounted on. */
export const GET_ROUTE = '/get'

export const GET_PRICING_HREF = '/pricing'
export const GET_SIGN_UP_HREF = '/sign-up'
export const GET_FREE_TOOLS_HREF = '/tools'

export const GET_NAV_LINKS: readonly GetNavLink[] = [
  { label: 'Features', href: '/ai-visibility' },
  { label: 'Product', href: '/prompt-tracking' },
  { label: 'Pricing', href: GET_PRICING_HREF },
  { label: 'About', href: '/about-us' },
  { label: 'Contact', href: '/contact' },
]

/** The AI engines signalor.ai tracks, shown as muted wordmarks. */
export const GET_ENGINES: readonly string[] = [
  'ChatGPT',
  'Perplexity',
  'Gemini',
  'Claude',
  'Copilot',
  'Grok',
  'Google AI',
  'DeepSeek',
]

export const GET_HEADLINE_LINES: readonly string[] = [
  'AI search that sends',
  'customers to your brand',
]

export const GET_SUBLINE =
  'The AI visibility platform that tracks, fixes and grows how ChatGPT, Gemini and Perplexity talk about you.'
