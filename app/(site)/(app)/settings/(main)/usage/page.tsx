import { EnginesCard } from '@/components/profile/engines-card'
import { PlanBilling } from '@/components/profile/plan-billing'
import { StatTiles } from '@/components/profile/stat-tiles'
import { SettingsHead } from '@/features/catalyst/components/settings/SettingsHead'
import { loadSettingsAccount } from '@/services/settings-account'

export const dynamic = 'force-dynamic'

export default async function UsageSettingsPage(): Promise<JSX.Element> {
  const data = await loadSettingsAccount()
  return (
    <>
      <SettingsHead
        title="Plan & usage"
        description="Your plan and how much of it you have used."
      />
      <div className="space-y-5">
        <PlanBilling plan={data.plan} unavailable={data.unavailable.plan} />
        <section aria-labelledby="usage-heading">
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="usage-heading" className="text-[15px] font-semibold text-[var(--cat-ink)]">
              Usage
            </h3>
            <span className="text-[12px] text-[var(--cat-ink-3)]">
              Analyses and auto-fixes count the last {data.usage.windowDays} days
            </span>
          </div>
          <StatTiles usage={data.usage} unavailable={data.unavailable.usage} />
        </section>
        <EnginesCard engines={data.engines} />
      </div>
    </>
  )
}
