/** The visible breadcrumb of each marketing page, worked out from its address. */

export interface TrailItem {
  name: string
  /** Left out when there is no page to go to, such as "Solutions". */
  href?: string
}

/** Parent pages, or a plain word for a group of pages without its own page. */
const PARENTS: Record<string, TrailItem> = {
  tools: { name: 'Free tools', href: '/tools' },
  solutions: { name: 'Solutions' },
  features: { name: 'AI Visibility', href: '/ai-visibility' },
  'ai-visibility-tracker': { name: 'AI Visibility', href: '/ai-visibility' },
  integration: { name: 'Integrations', href: '/integration' },
  'prompt-tracking': { name: 'Prompt tracking', href: '/prompt-tracking' },
  guides: { name: 'Guides', href: '/guides' },
  blog: { name: 'Blog', href: '/blog' },
  'creators-program': { name: 'Creators program', href: '/creators-program' },
}

/** Pages whose name can't be read off the address. */
const NAMES: Record<string, string> = {
  '/about-us': 'About',
  '/ai-visibility': 'AI Visibility',
  '/api': 'API & MCP',
  '/contact-sales': 'Contact sales',
  '/explorer': 'GEO report',
  '/help': 'Help center',
  '/policy': 'Privacy policy',
  '/site-map': 'Site map',
  '/terms': 'Terms and conditions',
  '/features/citation-gap-analysis': 'Citation gaps',
  '/features/ai-search-volume': 'Search demand',
  '/solutions/ecommerce': 'Ecommerce',
  '/prompt-tracking/ai-surfaces': 'AI surfaces',
  '/integration/wordpress': 'WordPress',
  '/tools/ai-crawler-checker': 'AI crawler checker',
  '/tools/ai-prompt-generator': 'AI prompt generator',
  '/tools/llms-txt-generator': 'llms.txt generator',
  '/tools/sitemap-generator': 'Sitemap generator',
  '/tools/url-analyzer': 'URL analyzer',
  '/ai-visibility-tracker/chatgpt': 'ChatGPT tracker',
  '/ai-visibility-tracker/google-ai-mode': 'Google AI Mode tracker',
  '/ai-visibility-tracker/google-ai-overviews': 'Google AI Overviews tracker',
  '/ai-visibility-tracker/perplexity': 'Perplexity tracker',
  '/ai-visibility-tracker/gemini': 'Gemini tracker',
  '/ai-visibility-tracker/claude': 'Claude tracker',
  '/guides/best-geo-platforms-enterprise': 'Best GEO platforms for enterprise',
  '/guides/monitor-brand-mentions-ai-search': 'Monitor brand mentions in AI search',
}

/** "brand-sentiment" -> "Brand sentiment" */
function fromSlug(slug: string): string {
  const words = slug.replaceAll('-', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/**
 * Home, the parent if there is one, then the page itself. `current` names pages the
 * address can't, such as a blog post. Empty on the homepage.
 */
export function breadcrumbTrail(pathname: string, current?: string): TrailItem[] {
  const parts = pathname.split('/').filter(Boolean)
  const [first, ...rest] = parts
  if (!first) return []
  const parent = PARENTS[first]
  const path = `/${parts.join('/')}`
  const own = rest.length === 0 ? parent?.name : undefined
  const name = current ?? NAMES[path] ?? own ?? fromSlug(parts[parts.length - 1] ?? '')
  const home = { name: 'Home', href: '/' }
  return rest.length > 0 && parent ? [home, parent, { name }] : [home, { name }]
}
