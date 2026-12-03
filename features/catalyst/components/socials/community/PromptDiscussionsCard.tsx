import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { ThreadRow } from '@/features/catalyst/components/socials/community/ThreadRow'
import type { CommunityThread } from '@/lib/api/agent-mode-community'

interface PromptDiscussionsCardProps {
  threads: CommunityThread[]
  platformLabel: string
  /** The per-prompt Google search runs only with Agent mode on. */
  agentMode: boolean
}

const PER_PROMPT = 3

/** Threads grouped by the tracked prompt they were found for. Pure. */
function byPrompt(threads: CommunityThread[]): [string, CommunityThread[]][] {
  const groups = new Map<string, CommunityThread[]>()
  for (const thread of threads) {
    for (const prompt of thread.discussedFor) {
      groups.set(prompt, [...(groups.get(prompt) ?? []), thread])
    }
  }
  return [...groups.entries()]
}

/** For each tracked prompt, the top threads Google returns on the platform. */
export function PromptDiscussionsCard({
  threads,
  platformLabel,
  agentMode,
}: PromptDiscussionsCardProps): JSX.Element {
  const groups = byPrompt(threads)
  const empty = agentMode
    ? `No ${platformLabel} threads found for your prompts yet. Run a search to look.`
    : `Turn on Agent mode to search Google for ${platformLabel} threads on each of your prompts every week.`
  return (
    <Card>
      <CardHead title="Where your prompts are discussed" />
      {groups.length === 0 ? (
        <p className="py-3 text-[12.5px] text-[var(--cat-ink-3)]">{empty}</p>
      ) : (
        <div className="flex flex-col gap-3 pt-1">
          {groups.map(([prompt, found]) => (
            <section key={prompt}>
              <h3 className="text-[12.5px] font-semibold text-[var(--cat-ink-2)]">“{prompt}”</h3>
              <ul>
                {found.slice(0, PER_PROMPT).map(thread => (
                  <ThreadRow key={thread.url} thread={thread} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Card>
  )
}
