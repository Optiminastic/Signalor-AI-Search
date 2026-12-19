import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { TrackerEngine } from '@/features/site/lib/ai-visibility-trackers'

interface TrackerStepsProps {
  engine: TrackerEngine
}

/** What to do with the results, then the three steps from question to fix. */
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
      <h3 className="text-foreground text-[17px] font-semibold tracking-tight">
        {soon ? 'Three things to do today' : 'From question to fix'}
      </h3>
      <ol className="mt-4 grid gap-4 md:grid-cols-3">
        {engine.steps.map((step, index) => (
          <li key={step.title} className="ring-border rounded-xl bg-white p-5 shadow-xs ring-1">
            <span className="bg-primary/10 text-primary-ink grid h-7 w-7 place-items-center rounded-full text-[13px] font-semibold tabular-nums">
              {index + 1}
            </span>
            <p className="text-foreground mt-3 text-[15px] font-semibold">{step.title}</p>
            <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">{step.body}</p>
          </li>
        ))}
      </ol>
    </ToolSection>
  )
}
