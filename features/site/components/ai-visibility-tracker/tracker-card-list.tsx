import type { TrackerCard } from '@/features/site/lib/ai-visibility-trackers'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

interface TrackerCardListProps {
  title: string
  cards: TrackerCard[]
  marker: 'do' | 'avoid'
}

/** A titled column of short cards with a coloured marker per row. */
export function TrackerCardList({ title, cards, marker }: TrackerCardListProps): React.JSX.Element {
  return (
    <div>
      <h3 className="text-foreground text-[17px] font-semibold tracking-tight">{title}</h3>
      <Stagger
        as="ul"
        className="ring-border divide-border mt-4 divide-y overflow-hidden rounded-xl bg-white ring-1"
      >
        {cards.map(card => (
          <StaggerItem as="li" key={card.title} className="flex gap-3 p-5">
            <span
              aria-hidden
              className={
                marker === 'do'
                  ? 'bg-success mt-2 h-1.5 w-1.5 shrink-0 rounded-full'
                  : 'bg-primary mt-2 h-1.5 w-1.5 shrink-0 rounded-full'
              }
            />
            <div>
              {card.tag && (
                <p
                  className={
                    marker === 'do'
                      ? 'text-success mb-1 text-[11px] font-semibold tracking-[0.14em] uppercase'
                      : 'text-primary-ink mb-1 text-[11px] font-semibold tracking-[0.14em] uppercase'
                  }
                >
                  {card.tag}
                </p>
              )}
              <p className="text-foreground text-[15px] font-semibold">{card.title}</p>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{card.body}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}
