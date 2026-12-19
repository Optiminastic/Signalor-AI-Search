import { FeatureCards } from '@/features/site/components/feature-page/feature-cards'
import { FeatureCopyBlock } from '@/features/site/components/feature-page/feature-copy-block'
import { FeatureProse } from '@/features/site/components/feature-page/feature-prose'
import { FeatureSteps } from '@/features/site/components/feature-page/feature-steps'
import { FeatureTable } from '@/features/site/components/feature-page/feature-table'
import type { FeatureBlock as Block } from '@/features/site/lib/feature-pages/types'

interface FeatureBlockProps {
  block: Block
}

/** Renders one content block by its kind. */
export function FeatureBlock({ block }: FeatureBlockProps): React.JSX.Element {
  switch (block.kind) {
    case 'cards':
      return <FeatureCards block={block} />
    case 'prose':
      return <FeatureProse block={block} />
    case 'table':
      return <FeatureTable block={block} />
    case 'steps':
      return <FeatureSteps block={block} />
    case 'copy':
      return <FeatureCopyBlock block={block} />
  }
}
