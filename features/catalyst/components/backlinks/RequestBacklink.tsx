import { useBacklinkRequest } from '@/hooks/useBacklinkRequest'
import type { RequestAllowance } from '@/lib/api/backlink-requests'
import type { CitationGap } from '@/lib/api/prompts'
import { ArrowRight } from '@/lib/icons'

import { ROW_ACTION } from './GetPlacedLink'

interface RequestBacklinkProps {
  gap: CitationGap
  slug: string | undefined
  allowance: RequestAllowance
}

const NOTE = 'text-[12.5px] font-medium text-[var(--cat-ink-2)]'

/** Ask us for a backlink on a site we don't sell, then what became of the request. */
export function RequestBacklink({
  gap,
  slug,
  allowance,
}: RequestBacklinkProps): JSX.Element | null {
  const { request, cancel, isSaving } = useBacklinkRequest(slug)
  if (gap.request === 'working') return <span className={NOTE}>We’re working on it</span>
  if (gap.request === 'declined') return <span className={NOTE}>We couldn’t get this site</span>
  if (gap.request === 'new') {
    return (
      <span className={`flex items-center gap-1.5 ${NOTE}`}>
        Requested
        <button
          type="button"
          disabled={isSaving}
          onClick={() => cancel(gap.domain)}
          aria-label={`Cancel the request for ${gap.domain}`}
          className="h-[34px] rounded-md px-2 font-normal text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] disabled:opacity-50"
        >
          Cancel
        </button>
      </span>
    )
  }
  if (!gap.can_request) return null
  const none = allowance.used >= allowance.limit
  return (
    <button
      type="button"
      disabled={isSaving || none}
      title={none ? `You’ve used all ${allowance.limit} requests this month` : undefined}
      onClick={() => request(gap.domain)}
      aria-label={`Request a backlink on ${gap.domain}`}
      className={`${ROW_ACTION} disabled:opacity-50`}
    >
      Request
      <ArrowRight size={15} aria-hidden />
    </button>
  )
}
