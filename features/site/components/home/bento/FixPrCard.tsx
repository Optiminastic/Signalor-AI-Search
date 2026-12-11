import { Check, Github } from '@/features/site/components/icons'

import { BentoCard } from './BentoCard'
import { ExampleTag } from './ExampleTag'

/** What the agent checked before asking for a review. */
const CHECKS: readonly string[] = [
  'Build passes',
  'Page still renders',
  'Business details readable by AI',
]

/** A fix the agent opened as a pull request, waiting for the team's review. */
export function FixPrCard(): JSX.Element {
  return (
    <BentoCard
      title="Fixes, opened as pull requests"
      text="The agent writes the change. You review it and merge."
    >
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground flex items-center gap-1.5 text-[13px]">
          <Github className="size-4" />
          northwind/website
        </p>
        <ExampleTag />
      </div>
      <div className="border-border mt-3 rounded-xl border p-3.5">
        <p className="text-foreground text-[14px] leading-snug font-medium">
          Add business details to the About page
        </p>
        <div className="mt-3 flex items-center justify-between text-[12.5px]">
          <span className="text-muted-foreground tabular-nums">
            <span className="text-success font-semibold">+24</span>{' '}
            <span className="font-semibold">-0</span> in 1 file
          </span>
          <span className="bg-success/10 text-success rounded-full px-2 py-0.5 font-medium">
            Ready to review
          </span>
        </div>
        <ul className="border-border mt-3 flex flex-col gap-1.5 border-t pt-3">
          {CHECKS.map(check => (
            <li key={check} className="text-muted-foreground flex items-center gap-2 text-[12.5px]">
              <Check className="text-success size-3.5" />
              {check}
            </li>
          ))}
        </ul>
      </div>
    </BentoCard>
  )
}
