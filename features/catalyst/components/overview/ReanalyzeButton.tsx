'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useAnalysisCooldown } from '@/hooks/useAnalysisCooldown'
import { useNewAnalysis } from '@/hooks/useNewAnalysis'
import { Loader2, RotateCw } from '@/lib/icons'

import { NextCheckBadge } from './NextCheckBadge'

/**
 * Starts a fresh analysis of the active brand. Restored to the Overview toolbar:
 * the redesign (b5df5b0) removed the old Overview and with it the only way to
 * re-analyse a brand from the dashboard. Inside the 24h cooldown it shows when the
 * next check is due instead.
 */
export function ReanalyzeButton(): JSX.Element {
  const { email, activeOrg } = useActiveProject()
  const { trigger, isRunning } = useNewAnalysis()
  const cooldown = useAnalysisCooldown()

  if (cooldown.onCooldown && !isRunning) {
    return <NextCheckBadge label={cooldown.label} progress={cooldown.progress} />
  }
  return (
    <PrimaryButton
      icon={isRunning ? undefined : RotateCw}
      disabled={!email || !activeOrg || isRunning}
      onClick={trigger}
    >
      {isRunning && <Loader2 size={16} className="animate-spin" />}
      {isRunning ? 'Analyzing…' : 'Re-analyze'}
    </PrimaryButton>
  )
}
