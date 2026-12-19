import { SignalRings } from '@/features/site/components/ai-visibility-tracker/signal-rings'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'
import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { StepsBlock } from '@/features/site/lib/feature-pages/types'

interface FeatureStepsProps {
  block: StepsBlock
}

/** Optional intro paragraphs, then the numbered steps on a dark band. */
export function FeatureSteps({ block }: FeatureStepsProps): React.JSX.Element {
  const intro = block.intro ? (
    <div className="space-y-4">
      {block.intro.map(paragraph => (
        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
      ))}
    </div>
  ) : undefined
  return (
    <ToolSection id={block.id} eyebrow={block.eyebrow} title={block.title} intro={intro}>
      <div className="relative overflow-hidden rounded-2xl bg-neutral-950 px-6 py-10 ring-1 ring-white/10 sm:px-10 sm:py-12">
        <SignalRings className="text-primary/40 -right-40 -bottom-48 h-[560px] w-[560px]" />
        <h3 className="relative text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {block.heading}
        </h3>
        <Stagger as="ol" className="relative mt-8 grid gap-6 md:grid-cols-3">
          {block.steps.map((step, index) => (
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
