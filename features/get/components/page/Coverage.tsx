import { LeadSourcing } from '@/components/affect-ui/lead-sourcing'
import { TabOverload } from '@/components/affect-ui/tab-overload'

import { FrameCell, FrameHeading, FrameSection } from './Frame'

const CORNER_ENGINES: [string, string, string, string] = [
  '/logos/gemini.svg',
  '/logos/perplexity.svg',
  '/logos/copilot.svg',
  '/logos/google.svg',
]

/** Why not check by hand: the tabs it replaces, and the engines it covers. */
export function Coverage(): JSX.Element {
  return (
    <FrameSection labelledBy="get-coverage-heading" hatched>
      <FrameHeading
        id="get-coverage-heading"
        title="Your buyers ask AI before they ask you"
        text="Know what every engine tells them, without asking each one yourself."
      />
      <ul className="divide-border grid grid-cols-[minmax(0,1fr)] divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
        <FrameCell
          title="No more checking tab by tab"
          text="Asking every engine by hand takes hours. Signalor.ai asks your buyers’ questions for you."
          picture={
            <div className="w-full max-w-md">
              <TabOverload label="Three overlapping browser windows" />
            </div>
          }
        />
        <FrameCell
          title="Six AI engines in one place"
          text="ChatGPT, Claude, Gemini, Perplexity, Copilot and Google AI, side by side."
          picture={
            <div className="w-full max-w-md">
              <LeadSourcing right="/logos/claude.svg" corners={CORNER_ENGINES} />
            </div>
          }
        />
      </ul>
    </FrameSection>
  )
}
