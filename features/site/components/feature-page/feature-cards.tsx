import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'
import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { CardsBlock } from '@/features/site/lib/feature-pages/types'
import { cn } from '@/features/site/lib/utils'

interface FeatureCardsProps {
  block: CardsBlock
}

/** A grid of short labelled cards; three or four across depending on the count. */
export function FeatureCards({ block }: FeatureCardsProps): React.JSX.Element {
  const four = block.cards.length % 4 === 0
  return (
    <ToolSection
      id={block.id}
      eyebrow={block.eyebrow}
      title={block.title}
      intro={block.intro}
      revealBody={false}
    >
      <Stagger
        as="ul"
        className={cn('grid gap-4 sm:grid-cols-2', four ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}
      >
        {block.cards.map(card => (
          <StaggerItem
            as="li"
            key={card.title}
            className="ring-border rounded-xl bg-white p-5 shadow-xs ring-1"
          >
            <p className="text-primary-ink text-[11px] font-semibold tracking-[0.14em] uppercase">
              {card.label}
            </p>
            <h3 className="text-foreground mt-2 text-[17px] font-semibold tracking-tight">
              {card.title}
            </h3>
            <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">{card.body}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </ToolSection>
  )
}
