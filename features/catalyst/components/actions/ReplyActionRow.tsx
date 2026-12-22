'use client'

import { useState } from 'react'

import { Chip } from '@/components/base/badges/chip'
import { ReplyCard } from '@/features/catalyst/components/socials/community/ReplyCard'
import type { CommunityReply } from '@/lib/api/agent-mode-community-replies'
import { ArrowRight, ExternalLink, MessageCircle, PenLine } from '@/lib/icons'

const BUTTON =
  'inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)]'

function buttonLabel(open: boolean, drafted: boolean): string {
  if (open) return 'Close'
  return drafted ? 'Review draft' : 'Write reply'
}

function describe(reply: CommunityReply): string {
  const parts = [reply.community]
  if (reply.engines.length > 0)
    parts.push(`Cited by ${reply.engines.length} AI engine${reply.engines.length > 1 ? 's' : ''}`)
  if (reply.snippet) parts.push(reply.snippet)
  return parts.filter(Boolean).join(' · ')
}

function ThreadTitle({ reply }: { reply: CommunityReply }): JSX.Element {
  return (
    <div className="min-w-0 flex-1">
      <a
        href={reply.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="inline-flex max-w-full items-center gap-1.5 text-[13px] font-medium text-[var(--cat-ink)] underline-offset-2 hover:underline"
      >
        <span className="truncate">{reply.title}</span>
        <ExternalLink size={12} className="shrink-0 text-[var(--cat-ink-3)]" />
      </a>
      <p className="mt-0.5 truncate text-[11px] text-[var(--cat-ink-3)]">{describe(reply)}</p>
    </div>
  )
}

/** One reply action in an Actions table: thread, draft status and a button that opens the reply card. */
export function ReplyActionRow({ reply }: { reply: CommunityReply }): JSX.Element {
  const [open, setOpen] = useState(false)
  const drafted = Boolean(reply.text)
  return (
    <div className={open ? 'bg-[var(--cat-hover)]/40' : undefined}>
      <div className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--cat-hover)]">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[var(--cat-hover)] text-[var(--cat-ink-2)]">
          <MessageCircle size={16} />
        </span>
        <ThreadTitle reply={reply} />
        <div className="flex w-[96px] shrink-0 justify-end">
          <Chip variant="caption" color={drafted ? 'blue' : 'neutral'}>
            {drafted ? 'Draft ready' : 'New'}
          </Chip>
        </div>
        <div className="flex w-[124px] shrink-0 justify-end">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={BUTTON}
          >
            {drafted ? <ArrowRight size={13} /> : <PenLine size={13} />}
            {buttonLabel(open, drafted)}
          </button>
        </div>
      </div>
      {open && (
        <div className="px-4 pb-3 pl-[60px]">
          <ReplyCard threadKey={reply.key} />
        </div>
      )}
    </div>
  )
}
