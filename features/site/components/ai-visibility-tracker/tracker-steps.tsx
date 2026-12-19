import { SignalRings } from '@/features/site/components/ai-visibility-tracker/signal-rings'
import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { TrackerEngine } from '@/features/site/lib/ai-visibility-trackers'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

interface TrackerStepsProps {
  engine: TrackerEngine
}

/** What to do with the results, then the three steps on a dark band. */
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
      <div className="relative overflow-hidden rounded-2xl bg-neutral-950 px-6 py-10 ring-1 ring-white/10 sm:px-10 sm:py-12">
        <SignalRings className="text-primary/40 -right-40 -bottom-48 h-[560px] w-[560px]" />
        <h3 className="relative text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {soon ? 'Three things to do today' : 'From question to fix'}
        </h3>
        <Stagger as="ol" className="relative mt-8 grid gap-6 md:grid-cols-3">
          {engine.steps.map((step, index) => (
            <StaggerItem as="li" key={step.title} className="border-t border-white/15 pt-5">
              <span className="text-primary text-[11px] font-semibold tracking-[0.16em] uppercase">
                Step {index + 1}
              </span>
              <p className="mt-2 text-[16px] font-semibold text-white">{step.title}</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/65">{step.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </ToolSection>
  )
}
