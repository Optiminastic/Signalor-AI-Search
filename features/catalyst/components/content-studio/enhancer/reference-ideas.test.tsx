import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { PageReferences } from '@/lib/api/content-sections'

import { ReferenceIdeas } from './ReferenceIdeas'

const REFS: PageReferences = {
  prompts: ['name plank gifts'],
  pages: [{ url: 'https://rival.example/p', domain: 'rival.example', title: '' }],
  ideas: [
    {
      kind: 'faq',
      title: 'FAQ: delivery',
      where: 'After section 2',
      why: '3 of 4 cited pages answer delivery questions.',
      evidence: ['rival.example'],
      draft: 'Q: How long?\nA: ...',
      missing: 'delivery times by city',
    },
  ],
}

describe('ReferenceIdeas', () => {
  it('shows each idea with where, why, evidence and what it needs', () => {
    const html = renderToStaticMarkup(<ReferenceIdeas references={REFS} />)
    expect(html).toContain('FAQ: delivery')
    expect(html).toContain('After section 2')
    expect(html).toContain('Seen on: rival.example')
    expect(html).toContain('Needs from you: delivery times by city')
  })

  it('asks for a rescan on older scans', () => {
    expect(renderToStaticMarkup(<ReferenceIdeas references={null} />)).toContain('Rescan')
  })
})
