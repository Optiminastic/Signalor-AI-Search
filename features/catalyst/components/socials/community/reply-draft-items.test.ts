import { describe, expect, it } from 'vitest'

import { replyDraftItems } from '@/features/catalyst/components/socials/community/reply-draft-items'
import type { CommunityThread } from '@/lib/api/agent-mode-community'
import type { CommunityReply } from '@/lib/api/agent-mode-community-replies'

const thread = (key: string): CommunityThread =>
  ({ key, url: `https://x/${key}`, title: key, community: 'r/x' }) as CommunityThread
const reply = (key: string, extra: Partial<CommunityReply>): CommunityReply =>
  ({ ...thread(key), text: '', status: 'open', ...extra }) as CommunityReply

describe('replyDraftItems', () => {
  it('lists written drafts first, then threads still without one', () => {
    const items = replyDraftItems(
      [
        reply('picked', {}),
        reply('written', { text: 'Hi' }),
        reply('skipped', { status: 'dismissed' }),
      ],
      ['picked', 'written', 'skipped', 'new'].map(thread),
    )
    expect(items.map(i => [i.key, i.hasDraft])).toEqual([
      ['written', true],
      ['picked', false],
      ['new', false],
    ])
  })

  it('keeps a draft whose thread is no longer listed', () => {
    expect(replyDraftItems([reply('old', { text: 'Hi' })], [])).toHaveLength(1)
  })
})
