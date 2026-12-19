import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { ProseBlock } from '@/features/site/lib/feature-pages/types'

interface FeatureProseProps {
  block: ProseBlock
}

/** A short explainer: two or three paragraphs at reading width. */
export function FeatureProse({ block }: FeatureProseProps): React.JSX.Element {
  return (
    <ToolSection id={block.id} eyebrow={block.eyebrow} title={block.title}>
      <div className="text-muted-foreground max-w-3xl space-y-4 text-base leading-relaxed">
        {block.paragraphs.map(paragraph => (
          <p key={paragraph.slice(0, 40)}>{paragraph}</p>
        ))}
      </div>
    </ToolSection>
  )
}
