import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { Listing, SiteEvidence } from '@/lib/api/marketplace'

import { MarketplaceTable } from './MarketplaceTable'
import { SiteEvidencePanel } from './site/SiteEvidencePanel'
import { SiteHeader } from './site/SiteHeader'

const SITE: Listing = {
  id: 7,
  domain: 'techblog.com',
  niches: ['Tech', 'Business'],
  authority: 71,
  domain_rating: 64,
  spam_score: 2,
  traffic: 52000,
  link_type: 'guest_post',
  link_type_label: 'Guest post',
  dofollow: true,
  link_rel_label: 'Follow',
  country: '',
  turnaround_days: 7,
  credits: 5000,
  ai_cited: true,
}

const EVIDENCE: SiteEvidence = {
  answers: 3,
  prompts_total: 1,
  named_you: 0,
  prompts: [{ id: 1, prompt: 'best phone cases', answers: 3, named_you: 0, rivals: ['Motorbae'] }],
  pages: ['https://techblog.com/best'],
}

const text = (html: string): string => html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ')

describe('marketplace list', () => {
  it('links each site to its page and shows an unconfirmed country as such', () => {
    const html = renderToStaticMarkup(
      <MarketplaceTable rows={[SITE]} siteHref={d => `/x?site=${d}`} />,
    )
    expect(html).toContain('href="/x?site=techblog.com"')
    expect(text(html)).toContain('Not confirmed')
    expect(text(html)).toContain('AI cites this site')
  })
})

describe('one site', () => {
  it('names who AI mentioned in the answers that used the site', () => {
    const html = text(renderToStaticMarkup(<SiteEvidencePanel evidence={EVIDENCE} />))
    expect(html).toContain('without naming you')
    expect(html).toContain('Motorbae')
    expect(html).toContain('techblog.com/best')
  })

  it('counts the answers that did name the brand', () => {
    const named = { ...EVIDENCE, named_you: 1, prompts: [{ ...EVIDENCE.prompts[0], named_you: 1 }] }
    const html = text(renderToStaticMarkup(<SiteEvidencePanel evidence={named} />))
    expect(html).toContain('and named you in 1')
    expect(html).toContain('You, Motorbae')
  })

  it('promises nothing when AI has not used the site', () => {
    const none = { answers: 0, prompts_total: 0, named_you: 0, prompts: [], pages: [] }
    const html = text(renderToStaticMarkup(<SiteEvidencePanel evidence={none} />))
    expect(html).toContain('used this site to answer your prompts so far')
    expect(html).not.toContain('Named in those answers')
  })

  it('says an unmeasured spam score is not known instead of 0', () => {
    const html = text(renderToStaticMarkup(<SiteHeader listing={{ ...SITE, spam_score: null }} />))
    expect(html).toContain('Not known')
  })
})
