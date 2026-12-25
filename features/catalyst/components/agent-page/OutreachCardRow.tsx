import Image from 'next/image'

import type {
  CardState,
  OutreachCard,
} from '@/features/catalyst/components/agent-page/outreach-cards'
import { Check, Linkedin, Loader2, UserPlus, X } from '@/lib/icons'

const LOGO_PX = 14
const MARK = 'grid size-[18px] shrink-0 place-items-center rounded-full'
const PILL =
  'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2.5 text-[12px] font-medium whitespace-nowrap text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'
const QUIET = 'shrink-0 text-[12px] text-[var(--cat-ink-3)]'

interface OutreachCardRowProps {
  card: OutreachCard
  onOpenApprovals: () => void
  /** Opens one draft for review over the chat. */
  onReview: (actionId: string) => void
}

interface StateMarkProps {
  state: CardState
  hasLead: boolean
}

function StateMark({ state, hasLead }: StateMarkProps): JSX.Element {
  if (state === 'drafting') {
    return (
      <Loader2 size={18} aria-label="Writing" className="animate-spin text-[var(--cat-ink-3)]" />
    )
  }
  if (state === 'closed') {
    return (
      <span aria-label="Not drafted" className={`${MARK} bg-[var(--cat-track)]`}>
        <X size={11} strokeWidth={2.6} className="text-[var(--cat-ink-3)]" />
      </span>
    )
  }
  if (state === 'needs_contact' && !hasLead) {
    return (
      <span aria-label="Needs a contact" className={`${MARK} bg-[var(--cat-track)]`}>
        <UserPlus size={11} strokeWidth={2.2} className="text-[var(--cat-ink-2)]" />
      </span>
    )
  }
  return (
    <span aria-label="Done" className={`${MARK} bg-success`}>
      <Check size={11} strokeWidth={3.2} className="text-white" />
    </span>
  )
}

function CardAction({ card, onOpenApprovals, onReview }: OutreachCardRowProps): JSX.Element {
  if (card.state === 'drafted') {
    const { actionId } = card
    const open = actionId ? () => onReview(actionId) : onOpenApprovals
    return (
      <button type="button" onClick={open} className={PILL}>
        Review draft
        <Image src="/logos/gmail.svg" alt="" width={LOGO_PX} height={LOGO_PX} />
      </button>
    )
  }
  if (card.state === 'needs_contact' && card.linkedin) {
    return (
      <a
        href={card.linkedin.url}
        target="_blank"
        rel="noopener noreferrer"
        title={card.linkedin.who || undefined}
        className={PILL}
      >
        Linkedin details
        <Linkedin size={LOGO_PX} aria-hidden className="text-[var(--cat-ink-2)]" />
      </a>
    )
  }
  if (card.state === 'needs_contact') {
    return (
      <button type="button" onClick={onOpenApprovals} className={PILL}>
        Add contact
      </button>
    )
  }
  if (card.state === 'sent') return <span className={QUIET}>Sent</span>
  if (card.state === 'closed') return <span className={QUIET}>Couldn’t draft</span>
  return <span className={`${QUIET} cat-agent-pulse`}>Writing…</span>
}

/**
 * One site: its name and what the owner can do on the first line, and the email's
 * subject (or the page, until the email exists) on its own line so it is never cut short.
 */
export function OutreachCardRow(props: OutreachCardRowProps): JSX.Element {
  const { card } = props
  return (
    <li className="flex gap-2.5 px-3 py-2.5">
      <span className="mt-[5px]">
        <StateMark state={card.state} hasLead={card.linkedin !== null} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-h-7 items-center justify-between gap-2">
          <span className="truncate text-[13px] font-medium text-[var(--cat-ink)]">
            {card.site}
          </span>
          <CardAction {...props} />
        </span>
        <span className="line-clamp-2 text-[12.5px] leading-snug text-[var(--cat-ink-2)]">
          {card.subtitle}
        </span>
      </span>
    </li>
  )
}
