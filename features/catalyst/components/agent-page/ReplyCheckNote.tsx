import { checkNote } from '@/features/catalyst/components/agent-page/prompt-cards'
import type { ReplyCheck } from '@/lib/api/agent-mode-chat'
import { AlertTriangle } from '@/lib/icons'

/** Shown under a reply when the server's check could not confirm part of it. */
export function ReplyCheckNote({ check }: { check: ReplyCheck | null }): JSX.Element | null {
  const note = checkNote(check)
  if (!note) return null
  return (
    <p
      role="note"
      className="mt-2 flex items-start gap-1.5 text-[12px] leading-snug text-[var(--cat-ink-2)]"
    >
      <AlertTriangle
        size={13}
        strokeWidth={2}
        aria-hidden
        className="text-warning mt-px shrink-0"
      />
      {note}
    </p>
  )
}
