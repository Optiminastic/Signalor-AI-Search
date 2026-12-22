import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { TrackerEngine } from '@/features/site/lib/ai-visibility-trackers'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

interface TrackerFeaturesProps {
  engine: TrackerEngine
}

/** Four cards: the questions tracking answers for this engine. */
export function TrackerFeatures({ engine }: TrackerFeaturesProps): React.JSX.Element {
  return (
    <ToolSection
      id="tracker-features"
      eyebrow={engine.status === 'soon' ? 'Coming soon' : 'What you get'}
      title={engine.features.title}
      intro="One view of the answers your buyers actually read."
      revealBody={false}
    >
      <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {engine.features.items.map(item => (
          <StaggerItem
            as="li"
            key={item.label}
            className="ring-border rounded-xl bg-white p-5 shadow-xs ring-1"
          >
            <p className="text-primary-ink text-[11px] font-semibold tracking-[0.14em] uppercase">
              {item.label}
            </p>
            <h3 className="text-foreground mt-2 text-[17px] font-semibold tracking-tight">
              {item.question}
            </h3>
            <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">{item.body}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </ToolSection>
  )
}
