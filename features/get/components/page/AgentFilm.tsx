import { GetHeroVideo } from '../GetHeroVideo'

import { FrameHeading, FrameSection } from './Frame'

/** The Signalor Agent intro video. */
export function AgentFilm(): JSX.Element {
  return (
    <FrameSection labelledBy="get-film-heading">
      <FrameHeading
        id="get-film-heading"
        title="See the Agent at work"
        text="One question in, a 30-day plan out."
        className="border-b-0 pb-10 sm:pb-12"
      />
      <div className="px-4 pb-14 sm:px-10">
        <div className="bg-muted border-border relative mx-auto aspect-video w-full max-w-5xl overflow-hidden rounded-2xl border">
          <GetHeroVideo />
        </div>
      </div>
    </FrameSection>
  )
}
