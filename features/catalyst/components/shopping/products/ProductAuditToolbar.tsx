'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { relativeTime } from '@/features/catalyst/live-visitors'
import type { ProductAudit } from '@/lib/api/product-audit'
import { RefreshCw } from '@/lib/icons'

interface ProductAuditToolbarProps {
  audit: ProductAudit | null
  running: boolean
  onStart: () => void
}

function lastRun(audit: ProductAudit | null, running: boolean): string {
  if (running) return 'Auditing your product pages… this takes a minute or two.'
  if (!audit?.finished_at)
    return 'Not audited yet. Finds product pages from your sitemap and checks up to 50.'
  return `Last audited ${relativeTime(audit.finished_at)}`
}

/** The audit button, with when it last ran (or that it is running). */
export function ProductAuditToolbar({
  audit,
  running,
  onStart,
}: ProductAuditToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">Product pages</h2>
        <p className="text-[12.5px] text-[var(--cat-ink-3)]" aria-live="polite">
          {lastRun(audit, running)}
        </p>
      </div>
      <PrimaryButton icon={RefreshCw} onClick={onStart} disabled={running}>
        {audit ? 'Re-audit product pages' : 'Audit product pages'}
      </PrimaryButton>
    </div>
  )
}
