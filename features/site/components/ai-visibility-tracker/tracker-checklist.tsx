import { TrackerCardList } from '@/features/site/components/ai-visibility-tracker/tracker-card-list'
import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { TrackerEngine } from '@/features/site/lib/ai-visibility-trackers'

interface TrackerChecklistProps {
  engine: TrackerEngine
}

/** What helps a brand appear, beside the common reasons it doesn't. */
export function TrackerChecklist({ engine }: TrackerChecklistProps): React.JSX.Element {
  return (
    <ToolSection
      id="tracker-checklist"
      eyebrow="Checklist"
      title={`What shapes your visibility in ${engine.name}`}
      intro="Practical places to start. None of these guarantees a mention."
      revealBody={false}
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <TrackerCardList title="Where to start" cards={engine.shapes} marker="do" />
        <TrackerCardList
          title={`Common reasons a brand is missing in ${engine.name}`}
          cards={engine.missing}
          marker="avoid"
        />
      </div>
    </ToolSection>
  )
}
