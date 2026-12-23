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
/** The free-score landing page; its call to action leads on to sign up. */
export const GET_TRY_HREF = '/try'

export const GET_NAV_LINKS: readonly GetNavLink[] = [
  { label: 'Features', href: '/ai-visibility' },
  { label: 'Product', href: '/prompt-tracking' },
  { label: 'Pricing', href: GET_PRICING_HREF },
  { label: 'About', href: '/about-us' },
  { label: 'Contact', href: '/contact' },
]

export interface GetClient {
  name: string
  logo: string
}

/** Clients shown in the "Trusted by" strip: logo files live in public/get/clients. */
export const GET_CLIENTS: readonly GetClient[] = [
  { name: 'Mirats Rewards', logo: '/get/clients/rewards.svg' },
  { name: 'Mirats Owlit', logo: '/get/clients/owlit.png' },
  { name: 'Mirats Audits', logo: '/get/clients/owlit.png' },
  { name: 'The 3D Printing Store', logo: '/get/clients/3d-printing-store.jpg' },
]

export const GET_HEADLINE_LINES: readonly string[] = [
  'AI search that sends',
  'customers to your brand',
]

export const GET_SUBLINE =
  'The AI visibility platform that tracks, fixes and grows how ChatGPT, Gemini and Perplexity talk about you.'
