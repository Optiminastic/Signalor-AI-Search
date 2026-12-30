import { EnginesPicture } from './EnginesPicture'
import { FrameCell, FrameHeading, FrameSection, type FrameCellProps } from './Frame'
import { JobPicture } from './JobPicture'
import { ToolsPicture } from './ToolsPicture'
import { WeekPicture } from './WeekPicture'

const WIDE_PICTURE = 'h-auto px-4 py-8 sm:px-8 sm:pt-10'
const CELL_PICTURE = 'h-auto px-4 py-8 sm:px-6 md:h-[380px] md:py-0'

const FEATURES: readonly FrameCellProps[] = [
  {
    title: 'Works with the tools you have',
    text: 'Connect Search Console, WordPress, Shopify and more. Fixes go where your site already lives.',
    picture: <ToolsPicture />,
    pictureClassName: WIDE_PICTURE,
    className: 'md:border-border md:col-span-2 md:border-b',
  },
  {
    title: 'Hand it a job, watch it work',
    text: 'It checks the engines, reads what they cite and drafts the fix. Then it stops for your yes.',
    picture: <JobPicture />,
    pictureClassName: CELL_PICTURE,
    className: 'md:border-border md:border-r md:border-b',
  },
  {
    title: 'See which brand AI names',
    text: 'One buyer question, six engines. Know who picks you and who picks a competitor.',
    picture: <EnginesPicture />,
    pictureClassName: CELL_PICTURE,
    className: 'md:border-border md:border-b',
  },
  {
    title: 'Keeps working through the week',
    text: 'Prompts are re-checked every week, and new fixes are waiting when you come back.',
    picture: <WeekPicture />,
    pictureClassName: WIDE_PICTURE,
    className: 'md:col-span-2',
  },
]

/** What the Agent does: its tools, a job, the engines it checks and its week. */
export function FeatureGrid(): JSX.Element {
  return (
    <FrameSection id="features" labelledBy="get-features-heading" hatched>
      <FrameHeading
        id="get-features-heading"
        title="One Agent for your AI visibility"
        text="Ask it a question, connect your tools, and it finds what is holding you back and drafts the fix."
      />
      <ul className="divide-border grid grid-cols-[minmax(0,1fr)] divide-y md:grid-cols-2 md:divide-y-0">
        {FEATURES.map(feature => (
          <FrameCell key={feature.title} {...feature} />
        ))}
      </ul>
    </FrameSection>
  )
}
