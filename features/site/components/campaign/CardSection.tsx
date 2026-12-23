import type { ReactNode } from 'react'

import type { Card } from '@/features/site/components/campaign/content'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { SectionHeading } from '@/features/site/components/home/SectionHeading'
import { Reveal } from '@/features/site/components/motion/reveal'

interface CardSectionProps {
  id: string
  title: string
  text?: string
  cards?: readonly Card[]
  /** Anything shown under the heading or the cards, such as a note or a figure strip. */
  children?: ReactNode
}

/** A section heading over a grid of cards in the home page's card style. */
export function CardSection({ id, title, text, cards, children }: CardSectionProps): JSX.Element {
  return (
    <section aria-labelledby={id} className="py-14 sm:py-20">
      <div className={HOME_CONTAINER}>
        <SectionHeading id={id} title={title} text={text} />
        {cards && (
          <Reveal>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map(card => (
                <li
                  key={card.title}
                  className="bg-card ring-border rounded-2xl p-5 shadow-sm ring-1 shadow-black/5 sm:p-6"
                >
                  {card.eyebrow && (
                    <p className="text-primary-ink mb-2 text-[12.5px] font-semibold">
                      {card.eyebrow}
                    </p>
                  )}
                  <h3 className="text-foreground text-[15px] font-semibold">{card.title}</h3>
                  <p className="text-muted-foreground mt-1 text-[13.5px] leading-relaxed">
                    {card.text}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
      {children && <div className="mt-8">{children}</div>}
    </section>
  )
}
