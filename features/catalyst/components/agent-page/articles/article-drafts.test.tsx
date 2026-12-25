import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ArticleDrafts } from '@/features/catalyst/components/agent-page/articles/ArticleDrafts'
import {
  BAR_GROUPS,
  BoardTabs,
  groupTabs,
  groupWaiting,
} from '@/features/catalyst/components/agent-page/BoardTabs'
import { TabMenu } from '@/features/catalyst/components/agent-page/TabMenu'
import { isSatelliteDraft } from '@/features/catalyst/satellite-topics'

const noop = (): void => {}

describe('Articles tab', () => {
  it('picks out satellite drafts only', () => {
    expect(isSatelliteDraft({ connector: 'satellite' })).toBe(true)
    expect(isSatelliteDraft({ connector: 'gmail' })).toBe(false)
  })

  it('says what happens when no article is waiting yet', () => {
    const html = renderToStaticMarkup(<ArticleDrafts drafts={[]} onOpen={noop} />)
    expect(html).toContain('Drafts to review')
    expect(html).toContain('No article is waiting')
  })

  const BADGES = {
    awaiting: 3,
    outcomeUnknown: false,
    articles: 1,
    social: 0,
    guest: 2,
    keywords: 0,
    business: 0,
  }
  const content = BAR_GROUPS.find(group => group.label === 'Content')
  if (!content) throw new Error('The Content group is missing from the top bar')

  it('lives in the top bar, not the sidebar, with the open page named on the button', () => {
    const sidebar = renderToStaticMarkup(
      <BoardTabs value="articles" onChange={noop} badges={BADGES} />,
    )
    expect(sidebar).not.toContain('data-tab="articles"')
    expect(sidebar).toContain('data-tab="approvals"')
    const menu = renderToStaticMarkup(
      <TabMenu group={content} value="articles" badges={BADGES} onChange={noop} />,
    )
    expect(menu).toContain('Articles')
    expect(menu).toContain('aria-haspopup="menu"')
  })

  it('counts what waits across the Content pages, and lists them in order', () => {
    expect(groupWaiting(content, BADGES)).toBe(3)
    expect(groupWaiting(content, { ...BADGES, articles: 0, guest: 0 })).toBe(0)
    // Social is hidden for now, so it is not offered.
    expect(groupTabs(content).map(tab => tab.id)).toEqual(['articles', 'guest', 'business'])
  })
})
