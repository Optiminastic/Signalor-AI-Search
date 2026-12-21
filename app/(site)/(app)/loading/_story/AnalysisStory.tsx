'use client'

import { CrawlingScene } from './CrawlingScene'
import { PlanningScene } from './PlanningScene'
import { PreparingScene } from './PreparingScene'
import { ScoringScene } from './ScoringScene'
import type { Stage } from './stages'

const SCENES: Record<Stage, { caption: string; Scene: () => JSX.Element }> = {
  crawling: { caption: 'Crawling your site', Scene: CrawlingScene },
  preparing: { caption: 'Preparing prompts for AI engines', Scene: PreparingScene },
  scoring: { caption: 'Scoring your six pillars', Scene: ScoringScene },
  planning: { caption: 'Planning your actions', Scene: PlanningScene },
}

/**
 * The analysis as a short story: one animated scene per stage, made of small pieces
 * of signalor.ai itself. Keyed by stage, so each scene plays its entrance afresh.
 */
export function AnalysisStory({ stage }: { stage: Stage }): JSX.Element {
  const { caption, Scene } = SCENES[stage]
  return (
    <figure className="flex flex-col items-center" aria-label={caption}>
      <div key={stage} className="story-scene grid h-[170px] w-full place-items-center">
        <Scene />
      </div>
      {/* No visible text on this screen: the caption is for screen readers only. */}
      <figcaption className="sr-only" aria-live="polite">
        {caption}
      </figcaption>
    </figure>
  )
}
