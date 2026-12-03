'use client'

import { useState } from 'react'

import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'
import type { CommunityReply } from '@/lib/api/agent-mode-community-replies'
import { AlertTriangle, Check, Copy, ExternalLink, RefreshCw } from '@/lib/icons'

interface ReplyDraftProps {
  reply: CommunityReply
  /** "Reddit" or "Quora", for the open-thread button. */
  platformLabel: string
  busy: boolean
  onSave: (text: string) => void
  onRewrite: () => void
  onStatus: (status: 'posted' | 'dismissed') => void
}

const SMALL_CHIP = `${CONTROL_CHIP} !h-[30px] !px-2.5 !text-[12px]`

function CopyButton({ text }: { text: string }): JSX.Element {
  const [copied, setCopied] = useState(false)
  const copy = (): void => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <button type="button" onClick={copy} className={SMALL_CHIP}>
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

interface ReplyActionsProps extends Omit<ReplyDraftProps, 'onSave'> {
  text: string
}

function ReplyActions({
  reply,
  platformLabel,
  text,
  busy,
  onRewrite,
  onStatus,
}: ReplyActionsProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <CopyButton text={text} />
      <a href={reply.url} target="_blank" rel="noopener noreferrer nofollow" className={SMALL_CHIP}>
        <ExternalLink size={13} /> Open on {platformLabel}
      </a>
      <button type="button" onClick={onRewrite} disabled={busy} className={SMALL_CHIP}>
        <RefreshCw size={13} /> {busy ? 'Writing…' : 'Rewrite'}
      </button>
      <button type="button" onClick={() => onStatus('dismissed')} className={SMALL_CHIP}>
        Not for me
      </button>
      <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-medium text-[var(--cat-ink-2)]">
        <input type="checkbox" checked={false} onChange={() => onStatus('posted')} />I posted this
      </label>
    </div>
  )
}

/** Phrases that still read as machine-written (from the saved text). */
function ReplyFlags({ flags }: { flags: string[] }): JSX.Element | null {
  if (flags.length === 0) return null
  return (
    <p className="text-[11.5px] text-[var(--cat-ink-2)]">
      Sounds AI-written, worth rewording:{' '}
      {flags.map(f => (
        <span key={f} className="mr-1 rounded bg-[var(--cat-hover)] px-1.5 py-0.5 font-medium">
          {f}
        </span>
      ))}
    </p>
  )
}

/**
 * The suggested reply: edit it, copy it, open the thread, then mark it posted or not for you.
 * The parent remounts it (via key) when a rewrite arrives, so local edits reset then.
 */
export function ReplyDraft(props: ReplyDraftProps): JSX.Element {
  const { reply, onSave } = props
  const [text, setText] = useState(reply.text)
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[var(--cat-border)] bg-[var(--cat-canvas)] p-2.5">
      <label
        className="text-[11.5px] font-medium text-[var(--cat-ink-3)]"
        htmlFor={`reply-${reply.id}`}
      >
        Suggested reply (edit freely, nothing is posted for you)
      </label>
      <textarea
        id={`reply-${reply.id}`}
        value={text}
        rows={6}
        onChange={e => setText(e.target.value)}
        onBlur={() => text !== reply.text && onSave(text)}
        className="w-full resize-y rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] p-2 text-[13px] leading-relaxed text-[var(--cat-ink)] outline-none focus:ring-1 focus:ring-[var(--cat-ink-3)]"
      />
      <ReplyActions {...props} text={text} />
      <ReplyFlags flags={reply.flags} />
      <p className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--cat-ink-3)]">
        <AlertTriangle size={12} /> Written from the title and preview only. Read the thread before
        posting.
      </p>
    </div>
  )
}
