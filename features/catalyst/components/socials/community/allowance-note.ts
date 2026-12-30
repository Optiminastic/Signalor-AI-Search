import type { MonthlyAllowance } from '@/lib/api/agent-mode-community-replies'

/**
 * One line about the plan's monthly allowance of outreach and reply drafts, or null when
 * the plan has no such limit (a cap of 0 means unlimited, so there is nothing to say).
 */
export function allowanceNote(allowance: MonthlyAllowance | null | undefined): string | null {
  if (!allowance || allowance.cap <= 0) return null
  const left = Math.max(0, allowance.cap - allowance.used)
  if (left === 0) return `You have used all ${allowance.cap} drafts this month.`
  return `${left} of ${allowance.cap} drafts left this month.`
}
