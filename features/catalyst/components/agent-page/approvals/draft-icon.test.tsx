import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { DraftIcon } from '@/features/catalyst/components/agent-page/approvals/DraftIcon'

const LINKEDIN_BLUE = '#0a66c2'

function html(kind: string, platform?: string): string {
  return renderToStaticMarkup(<DraftIcon kind={kind} platform={platform} />)
}

describe('DraftIcon', () => {
  it('wears the platform colour for a post on a known platform', () => {
    expect(html('publish_social_post', 'linkedin')).toContain(LINKEDIN_BLUE)
  })

  it('falls back to the plain post icon for a platform it does not know', () => {
    const unknown = html('publish_social_post', 'mastodon')
    expect(unknown).toBe(html('publish_social_post'))
    expect(unknown).not.toContain(LINKEDIN_BLUE)
  })

  it('tells emails, follow-ups and articles apart', () => {
    const looks = ['send_outreach_email', 'send_follow_up', 'publish_article'].map(k => html(k))
    expect(new Set(looks).size).toBe(looks.length)
  })

  it('ignores a platform on anything that is not a post', () => {
    expect(html('send_outreach_email', 'linkedin')).toBe(html('send_outreach_email'))
  })
})
