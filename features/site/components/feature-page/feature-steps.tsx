import { StepsPanel } from '@/features/site/components/landing/steps-panel'
import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { StepsBlock } from '@/features/site/lib/feature-pages/types'

interface FeatureStepsProps {
  block: StepsBlock
}

/** Optional intro paragraphs, then the numbered steps. */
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
      <StepsPanel heading={block.heading} steps={block.steps} />
    </ToolSection>
  )
}
