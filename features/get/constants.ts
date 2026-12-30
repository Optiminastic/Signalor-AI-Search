/** The public address of the purchase landing page. */
export const GET_SITE_URL = 'https://get.signalor.ai'

/** Search title and description: what the page is, in the words people search for. */
export const GET_PAGE_TITLE = 'AI SEO Agent for ChatGPT, Gemini & Perplexity'
export const GET_PAGE_DESCRIPTION =
  'Track how ChatGPT, Gemini and Perplexity talk about your brand. The Signalor.ai Agent finds what is missing and drafts the fixes for your approval. Start free.'
export const GET_PAGE_KEYWORDS: string[] = [
  'AI SEO agent',
  'AI visibility',
  'generative engine optimization',
  'answer engine optimization',
  'rank in ChatGPT',
  'AI search visibility tool',
  'prompt tracking',
  'Signalor.ai',
]

/** The page's dark background: --home-canvas of `.get-scope` in globals.css. */
export const GET_DARK_CANVAS = '#121213'

export const GET_PRICING_HREF = '/pricing'
export const GET_SIGN_UP_HREF = '/sign-up'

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
  'Rank your brand No.\u00a01',
  'on the internet',
]

export const GET_SUBLINE =
  "Enroll in the world's most powerful SEO agent. It tracks, fixes and grows how ChatGPT, Gemini and Perplexity talk about you."
