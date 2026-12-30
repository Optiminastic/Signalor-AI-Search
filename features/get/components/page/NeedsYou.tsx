import { ApprovalBoard } from './ApprovalBoard'
import { FrameHeading, FrameSection } from './Frame'

/** The Agent does the work; the visitor presses Approve. */
export function NeedsYou(): JSX.Element {
  return (
    <FrameSection labelledBy="get-needs-you-heading">
      <FrameHeading
        id="get-needs-you-heading"
        title="The Agent does the work."
        quiet="You only press approve."
        text="It tracks, writes and reports in the background. What needs a decision comes to you. Try it below."
        className="border-b-0 pb-10 sm:pb-12"
      />
      <div className="px-3 pb-12 sm:px-8 sm:pb-14">
        <ApprovalBoard />
        <p className="text-muted-foreground mt-6 text-center text-[13.5px]">
          Nothing is sent or published without your yes.
        </p>
      </div>
    </FrameSection>
  )
}
