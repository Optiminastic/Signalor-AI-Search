import overrides from '@/features/site/lib/blog-meta-overrides.json'

/**
 * Meta tags for blog posts, set from the SEO sheet (28 Dec 2026).
 * Only the page's meta tags change: the post heading and blog cards still come from Sanity.
 * Titles are up to 60 characters and descriptions up to 160, so Google shows them in full.
 */
export type BlogMeta = { title: string; description: string }

export const BLOG_META_OVERRIDES: Readonly<Record<string, BlogMeta>> = overrides

export function blogMetaFor(slug: string, fallback: BlogMeta): BlogMeta {
  return BLOG_META_OVERRIDES[slug] ?? fallback
}
