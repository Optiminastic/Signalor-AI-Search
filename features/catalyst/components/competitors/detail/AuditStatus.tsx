import { dayOf } from '@/features/catalyst/competitor-analysis'
import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import type { CompetitorAudit } from '@/lib/api/competitor-analysis'
import { Loader2 } from '@/lib/icons'

interface AuditStatusProps {
  audit: { start: () => void; starting: boolean; startError: string | null }
  data: CompetitorAudit
  name: string
}

/** What is happening with the competitor's website check; nothing once it is ready. */
export function AuditStatus({ audit, data, name }: AuditStatusProps): JSX.Element | null {
  const failed = data.status === 'failed' || audit.startError !== null
  if (data.status === 'ready' && !failed) return null
  const kept = data.rival ? ` Showing the result from ${dayOf(data.rival.measured_at)}.` : ''
  return (
    <div
      role="status"
      className="cat-card-edge flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-5 py-4 text-[13px] text-[var(--cat-ink)]"
    >
      {!failed && (
        <Loader2 size={16} aria-hidden className="shrink-0 animate-spin text-[var(--cat-ink-3)]" />
      )}
      <span className="min-w-0 flex-1">
        {failed
          ? (audit.startError ??
            `We couldn't check ${name}'s website. You can try again in 10 minutes.`)
          : `Checking ${name}'s website. It takes a few minutes, and you can leave this page.`}
        {kept}
      </span>
      {failed && (
        <button
          type="button"
          onClick={audit.start}
          disabled={audit.starting}
          className={PLAN_OUTLINE_BUTTON}
        >
          Try again
        </button>
      )}
    </div>
  )
}
