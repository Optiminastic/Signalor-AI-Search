import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { ThreadRow } from '@/features/catalyst/components/socials/community/ThreadRow'
import type { CommunityThread } from '@/lib/api/agent-mode-community'

interface ThreadListCardProps {
  title: string
  threads: CommunityThread[]
  empty: string
  /** One line under the title explaining what the list is. */
  hint?: string
}

/** A titled card listing threads, or a one-line empty message. */
export function ThreadListCard({ title, threads, empty, hint }: ThreadListCardProps): JSX.Element {
  return (
    <Card>
      <CardHead title={title} />
      {hint && <p className="mb-1 text-[12px] text-[var(--cat-ink-3)]">{hint}</p>}
      {threads.length === 0 ? (
        <p className="py-3 text-[12.5px] text-[var(--cat-ink-3)]">{empty}</p>
      ) : (
        <ul>
          {threads.map(thread => (
            <ThreadRow key={thread.url} thread={thread} showPrompts />
          ))}
        </ul>
      )}
    </Card>
  )
}
