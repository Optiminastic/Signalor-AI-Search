import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { ThreadReply } from '@/features/catalyst/components/socials/community/ThreadReply'
import type { CommunityThread } from '@/lib/api/agent-mode-community'
import { ExternalLink } from '@/lib/icons'

interface ThreadRowProps {
  thread: CommunityThread
  /** Show the prompts it was cited or found for. */
  showPrompts?: boolean
}

const CHIP = 'rounded px-1.5 py-0.5 text-[11px] font-medium'
const MUTED_CHIP = `${CHIP} bg-[var(--cat-hover)] text-[var(--cat-ink-2)]`

function Tags({ thread }: { thread: CommunityThread }): JSX.Element {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {thread.community && <span className={MUTED_CHIP}>{thread.community}</span>}
      {thread.engines.map(engine => (
        <EngineLogo key={engine} name={engine} size={16} />
      ))}
      {thread.mentionsBrand && (
        <span className={`${CHIP} bg-[var(--cat-hover)] text-[var(--cat-ink)]`}>Mentions you</span>
      )}
      {thread.competitors.map(name => (
        <span key={name} className={MUTED_CHIP}>
          {name}
        </span>
      ))}
    </span>
  )
}

/** One thread: linked title, community, citing engines and who it names, plus a reply area. */
export function ThreadRow({ thread, showPrompts = false }: ThreadRowProps): JSX.Element {
  const prompts = [...new Set([...thread.citedFor, ...thread.discussedFor])]
  return (
    <li className="flex flex-col gap-1.5 border-t border-[var(--cat-border)] py-2.5 first:border-t-0">
      <a
        href={thread.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="inline-flex items-start gap-1.5 text-[13px] font-medium text-[var(--cat-ink)] hover:underline"
      >
        <span className="min-w-0">{thread.title}</span>
        <ExternalLink size={13} className="mt-0.5 shrink-0 text-[var(--cat-ink-3)]" />
      </a>
      <Tags thread={thread} />
      {showPrompts && prompts.length > 0 && (
        <p className="text-[11.5px] text-[var(--cat-ink-3)]">For: {prompts.join(' · ')}</p>
      )}
      <ThreadReply threadKey={thread.key} />
    </li>
  )
}
