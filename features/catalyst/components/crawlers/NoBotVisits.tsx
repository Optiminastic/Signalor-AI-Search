import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { TrackerSetupCard } from '@/features/catalyst/components/outcomes/TrackerSetupCard'

/** Before the first AI bot visit arrives: why it is empty, and how to connect the site. */
export function NoBotVisits(): JSX.Element {
  return (
    <div className="cat-stagger flex flex-col gap-2">
      <Card>
        <CardHead title="AI bot visits" />
        <p className="text-[13px] text-[var(--cat-ink-2)]">
          No AI bot visits in the last 30 days. Visits from bots like GPTBot and ClaudeBot show here
          once your server reports them. The Next.js setup does this. The script alone can&apos;t,
          because AI bots don&apos;t run scripts.
        </p>
      </Card>
      <TrackerSetupCard />
    </div>
  )
}
