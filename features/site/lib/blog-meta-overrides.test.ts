import { describe, expect, it } from 'vitest'

import { BLOG_META_OVERRIDES, blogMetaFor } from '@/features/site/lib/blog-meta-overrides'

const entries = Object.entries(BLOG_META_OVERRIDES)

describe('blog meta overrides', () => {
  it('covers the ten posts from the SEO sheet', () => {
    expect(entries).toHaveLength(10)
  })

  it.each(entries)('%s fits the search result limits', (_slug, meta) => {
    expect(meta.title.length).toBeGreaterThan(0)
    expect(meta.title.length).toBeLessThanOrEqual(60)
    expect(meta.description.length).toBeGreaterThanOrEqual(120)
    expect(meta.description.length).toBeLessThanOrEqual(160)
  })

  it('uses the override for a listed slug', () => {
    const [slug, meta] = entries[0]
    expect(blogMetaFor(slug, { title: 'x', description: 'y' })).toEqual(meta)
  })

  it('keeps the post own meta for any other slug', () => {
    const fallback = { title: 'Post title', description: 'Post excerpt' }
    expect(blogMetaFor('not-in-the-sheet', fallback)).toBe(fallback)
  })
})
