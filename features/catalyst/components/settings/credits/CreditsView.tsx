'use client'

import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCredits } from '@/hooks/useCredits'

import { SettingsHead } from '../SettingsHead'
import { SettingsState } from '../shared/SettingsState'

import { BalanceCard } from './BalanceCard'
import { CreditChanges } from './CreditChanges'

/** Settings > Credits. */
export function CreditsView(): JSX.Element {
  const { data, isError } = useCredits()
  const { orgSlug } = useActiveProject()
  const marketplace = orgSlug ? `/dashboard/${orgSlug}/backlinks?tab=marketplace` : null
  return (
    <div className="@container space-y-3.5">
      <SettingsHead title="Credits" description="Where your credits came from and went" />
      <SettingsState
        what="credits"
        skeleton={
          <div className="space-y-3.5">
            <SkeletonCard titled>
              <SkeletonChart height={170} />
            </SkeletonCard>
            <SkeletonCard className="p-0">
              <SkeletonTable rows={6} columns={['w-24', 'w-14']} />
            </SkeletonCard>
          </div>
        }
        isError={isError}
        ready={Boolean(data)}
      >
        {data && (
          <>
            <BalanceCard credits={data} marketplaceHref={marketplace} />
            <CreditChanges history={data.history} />
          </>
        )}
      </SettingsState>
    </div>
  )
}
