import type { MetadataRoute } from 'next'
import { groq } from 'next-sanity'

import { SITE_URL } from '@/features/site/lib/seo'
import { client } from '@/features/site/sanity/lib/client'

interface Route {
  path: string
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  priority: number
}

const PUBLIC_ROUTES: Route[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/pricing', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/about-us', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/blog', changeFrequency: 'daily', priority: 0.9 },
  { path: '/ai-visibility', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/recommendations', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/explorer', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/solutions/visibility', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/solutions/ecommerce', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/features/brand-sentiment', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/features/citation-gap-analysis', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/features/ai-search-volume', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/features/fact-check', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/features/sitemap-audit', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/security', changeFrequency: 'weekly', priority: 0.5 },
  { path: '/solutions/competitive-lens', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/solutions/fix-playbook', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/ai-visibility-tracker/chatgpt', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/ai-visibility-tracker/google-ai-mode', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/ai-visibility-tracker/google-ai-overviews', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/ai-visibility-tracker/perplexity', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/ai-visibility-tracker/gemini', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/ai-visibility-tracker/claude', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/prompt-tracking', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/prompt-tracking/ai-surfaces', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/prompt-tracking/prompt-library', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/integration', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/integration/shopify', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/integration/wordpress', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/tools', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/tools/competitors-analysis', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/tools/domain-rating', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/tools/ai-crawler-checker', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/tools/llms-txt-generator', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/tools/sitemap-generator', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/tools/ai-prompt-generator', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/tools/schema-validator', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/tools/url-analyzer', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/creators-program', changeFrequency: 'monthly', priority: 0.6 },
  // /creators-program/apply is auth-gated (guests are redirected to /creator/sign-up),
  // so it's intentionally not indexed - kept out of the sitemap.
  { path: '/site-map', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/policy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
]

const BLOG_POSTS_FOR_SITEMAP = groq`
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
    "slug": slug.current,
    "lastModified": coalesce(_updatedAt, publishedAt)
  }
`

interface BlogPostEntry {
  slug: string
  lastModified: string
}

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const posts = await client
    .fetch<BlogPostEntry[]>(BLOG_POSTS_FOR_SITEMAP)
    .catch(() => [] as BlogPostEntry[])

  const staticEntries: MetadataRoute.Sitemap = PUBLIC_ROUTES.map(r => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }))

  const postEntries: MetadataRoute.Sitemap = posts.map(p => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: p.lastModified ? new Date(p.lastModified) : now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...staticEntries, ...postEntries]
}
