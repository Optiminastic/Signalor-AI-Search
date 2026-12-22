import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'
import type { CodoseoSeverity } from '@/lib/api/siteAuditCodoseo'

/** Severity dot / tag colour: critical red, warning amber, notice muted. */
export function severityColor(severity: CodoseoSeverity): string {
  if (severity === 'critical') return NEG
  if (severity === 'warning') return YELLOW
  return 'var(--cat-ink-3)'
}

/** HTTP status colour: 2xx green, 3xx amber, 4xx/5xx red, none muted. */
export function statusColor(status: number | null): string {
  if (!status) return 'var(--cat-ink-3)'
  if (status < 300) return GREEN
  if (status < 400) return YELLOW
  return NEG
}
