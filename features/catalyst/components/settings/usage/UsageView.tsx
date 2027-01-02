import { SettingsHead } from '../SettingsHead'

import { AiUsageCard } from './AiUsageCard'
import { AnalysesTable } from './AnalysesTable'
import { DailyAnswersCard } from './DailyAnswersCard'
import { PlanStrip } from './PlanStrip'
import { UsageMeters } from './UsageMeters'

/** Settings > Plan & usage. */
export function UsageView(): JSX.Element {
  return (
    <div className="@container space-y-3.5">
      <SettingsHead
        title="Plan & usage"
        description="What you have, what you used and where it went"
      />
      <PlanStrip />
      <UsageMeters />
      <AiUsageCard />
      <DailyAnswersCard />
      <AnalysesTable />
    </div>
  )
}
