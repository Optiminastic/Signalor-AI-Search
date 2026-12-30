import { FrameHeading, FrameSection } from './Frame'
import { PlanPicker } from './plans/PlanPicker'

/** The plans for one person, one brand or an agency. */
export function Plans(): JSX.Element {
  return (
    <FrameSection id="pricing" labelledBy="get-pricing-heading">
      <FrameHeading
        id="get-pricing-heading"
        title="Start free, grow when you are ready"
        text="Try it free on one page, or pick a monthly plan."
        className="border-b-0 pb-8 sm:pb-8"
      />
      <PlanPicker />
    </FrameSection>
  )
}
