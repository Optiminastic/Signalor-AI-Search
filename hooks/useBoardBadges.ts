'use client'

import { awaitingCount, unknownCount } from '@/features/catalyst/agent-approvals'
import type { BoardBadges } from '@/features/catalyst/components/agent-page/BoardTabs'
import { isSatelliteDraft } from '@/features/catalyst/satellite-topics'
import type { AgentApprovals } from '@/hooks/useAgentApprovals'
import { useBusinessProfile } from '@/hooks/useBusinessProfile'
import { useGuestPosts } from '@/hooks/useGuestPosts'
import { useKeywords } from '@/hooks/useKeywords'
import type { GuestStage } from '@/lib/api/agent-mode-guest-posts'

/** Guest-post stages where the owner has something to do. */
const GUEST_NEEDS_YOU = new Set<GuestStage>(['pitch_waiting', 'needs_contact', 'replied'])

interface ExtraBadges {
  guestNeedsYou: number
  newKeywordGaps: number
  noBusinessListing: boolean
}

function boardBadges(approvals: AgentApprovals, extra: ExtraBadges): BoardBadges {
  const waitingSocial = approvals.pending.filter(
    a => a.kind === 'publish_social_post' && a.state === 'awaiting_approval',
  )
  return {
    awaiting: awaitingCount(approvals.pending),
    outcomeUnknown: unknownCount(approvals.results) > 0,
    articles: approvals.pending.filter(isSatelliteDraft).length,
    social: waitingSocial.length,
    guest: extra.guestNeedsYou,
    keywords: extra.newKeywordGaps,
    business: extra.noBusinessListing ? 1 : 0,
  }
}

/** Count badges for every tab, from the data each tab already loads. */
export function useBoardBadges(orgSlug: string, approvals: AgentApprovals): BoardBadges {
  const guest = useGuestPosts(orgSlug)
  const keywords = useKeywords(orgSlug)
  const business = useBusinessProfile(orgSlug)
  return boardBadges(approvals, {
    guestNeedsYou: guest.report?.sites.filter(s => GUEST_NEEDS_YOU.has(s.stage)).length ?? 0,
    newKeywordGaps: keywords.report?.newGaps ?? 0,
    noBusinessListing: business.report?.status === 'not_found',
  })
}
