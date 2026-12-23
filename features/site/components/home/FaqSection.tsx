import Link from 'next/link'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'

export interface FaqEntry {
  question: string
  answer: string
}

interface FaqSectionProps {
  /** The same entries the page publishes as FAQ structured data. */
  items: readonly FaqEntry[]
  title?: string
}

/** Title and a contact line on the left; the questions on the right, one open at a time. */
export function FaqSection({ items, title = 'Questions, answered' }: FaqSectionProps): JSX.Element {
  return (
    <section aria-labelledby="home-faq-heading" className={`${HOME_CONTAINER} py-16 sm:py-20`}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <h2
            id="home-faq-heading"
            className="text-foreground text-3xl leading-[1.15] font-medium tracking-tight sm:text-4xl"
          >
            {title}
          </h2>
          <p className="text-muted-foreground mt-3 text-[15px] leading-relaxed">
            Something else?{' '}
            <Link href="/contact" className="text-primary-ink font-medium hover:underline">
              Talk to us
            </Link>
            .
          </p>
        </div>
        <Accordion className="border-border border-t">
          {items.map(item => (
            <AccordionItem
              key={item.question}
              value={item.question}
              className="border-border border-b"
            >
              <AccordionTrigger className="text-foreground py-5 text-left text-[15px] font-medium hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-5 text-[14px] leading-relaxed">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
