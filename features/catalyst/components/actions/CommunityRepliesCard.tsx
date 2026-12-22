'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { ReplyActionRow } from '@/features/catalyst/components/actions/ReplyActionRow'
import { AgentSectionPanel } from '@/features/catalyst/components/agent/AgentSectionPanel'
import { PLATFORM_META } from '@/features/catalyst/components/socials/community/platform-meta'
import {
  RepliesProvider,
  useReplies,
} from '@/features/catalyst/components/socials/community/RepliesContext'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCommunity } from '@/hooks/useCommunity'
import type { CommunityPlatform } from '@/lib/api/agent-mode-community'
import { MessageCircle } from '@/lib/icons'

function ColumnHeader({ noun }: { noun: string }): JSX.Element {
  return (
    <div className="flex items-center gap-3 border-b border-[var(--cat-border-soft)] px-4 py-2 text-[10px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase">
      <span className="w-8 shrink-0" />
      <span className="flex-1">{noun}</span>
      <span className="w-[96px] shrink-0 text-right">Status</span>
      <span className="w-[124px] shrink-0" />
    </div>
  )
}

function Footer({
  posted,
  skipped,
  href,
}: {
  posted: number
  skipped: number
  href: string
}): JSX.Element {
  return (
    <div className="flex items-center gap-2 border-t border-[var(--cat-border-soft)] px-4 py-2 text-[11px] text-[var(--cat-ink-3)]">
      <span>
        Signalor never posts; you decide. {posted} posted · {skipped} not for you
      </span>
      <TransitionLink
        href={href}
        className="ml-auto font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
      >
        Open in Social
      </TransitionLink>
    </div>
  )
}

function RepliesSection(): JSX.Element | null {
  const replies = useReplies()
  const brandPath = useBrandPath()
  if (!replies?.data) return null
  const all = replies.data.replies
  const open = all.filter(r => r.status === 'open')
  const quora = replies.platform === 'quora'
  return (
    <AgentSectionPanel
      icon={MessageCircle}
      title={`${PLATFORM_META[replies.platform].label} replies`}
      count={open.length}
    >
      <ColumnHeader noun={quora ? 'Question' : 'Thread'} />
      {open.length === 0 ? (
        <p className="px-4 py-4 text-[12.5px] text-[var(--cat-ink-3)]">
          Nothing open right now. New {quora ? 'questions' : 'threads'} are picked each week.
        </p>
      ) : (
        <div className="divide-y divide-[var(--cat-border-soft)]">
          {open.map(reply => (
            <ReplyActionRow key={reply.id} reply={reply} />
          ))}
        </div>
      )}
      <Footer
        posted={all.filter(r => r.status === 'posted').length}
        skipped={all.filter(r => r.status === 'dismissed').length}
        href={brandPath(`socials?view=${replies.platform}`)}
      />
    </AgentSectionPanel>
  )
}

/** One platform's reply actions on the Actions page, laid out like the plan's sections. */
export function CommunityRepliesCard({ platform }: { platform: CommunityPlatform }): JSX.Element {
  const { report } = useCommunity(platform)
  return (
    <RepliesProvider brand={report?.brand ?? ''} platform={platform}>
      <RepliesSection />
    </RepliesProvider>
  )
}
