import type { ReactNode } from 'react'

import type { PageSectionAudit } from '@/lib/api/content-sections'
import { AlertTriangle } from '@/lib/icons'

interface NoticeProps {
  tone: 'warn' | 'info'
  children: ReactNode
}

interface EnhancerNoticesProps {
  scanError: string | null
  applyError: string | null
  applyNotice: string | null
  audit: PageSectionAudit | null
}

function Notice({ tone, children }: NoticeProps): JSX.Element {
  const cls =
    tone === 'warn'
      ? 'border-[#e0a43d]/40 bg-[#e0a43d]/10'
      : 'border-[var(--cat-card-border)] bg-[var(--cat-hover)]'
  return (
    <div className={`rounded-lg border px-3.5 py-2.5 text-[12px] text-[var(--cat-ink-2)] ${cls}`}>
      {children}
    </div>
  )
}

function CheckIssues({ issues }: { issues: string[] }): JSX.Element {
  return (
    <Notice tone="warn">
      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--cat-ink)]">
        <AlertTriangle size={13} /> Check these claims before applying:
      </span>
      <ul className="mt-1 list-disc pl-4">
        {issues.map(issue => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </Notice>
  )
}

/** Scan errors, apply progress, and fact-check warnings, above the sections. */
export function EnhancerNotices(props: EnhancerNoticesProps): JSX.Element {
  const { scanError, applyError, applyNotice, audit } = props
  const issues = audit && !audit.check_passed ? audit.check_issues : []
  return (
    <>
      {scanError && <Notice tone="warn">{scanError}</Notice>}
      {applyError && <Notice tone="warn">{applyError}</Notice>}
      {!applyError && applyNotice && <Notice tone="info">{applyNotice}</Notice>}
      {issues.length > 0 && <CheckIssues issues={issues} />}
    </>
  )
}
