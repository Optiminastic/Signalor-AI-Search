import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { TrackerEngine } from '@/features/site/lib/ai-visibility-trackers'
import { StepsPanel } from '@/features/site/components/landing/steps-panel'

interface TrackerStepsProps {
  engine: TrackerEngine
}

/** What to do with the results, then the three steps. */
export function TrackerSteps({ engine }: TrackerStepsProps): React.JSX.Element {
  const soon = engine.status === 'soon'
  return (
    <ToolSection
      id="tracker-act"
      eyebrow="Act on it"
      title={
        soon
          ? `What to do before ${engine.name} tracking`
          : `What to do with your ${engine.name} results`
      }
      intro={
        <div className="space-y-4">
          {engine.act.map(paragraph => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
      }
    >
      <StepsPanel
        heading={soon ? 'Three things to do today' : 'From question to fix'}
        steps={engine.steps}
      />
    </ToolSection>
  )
}
