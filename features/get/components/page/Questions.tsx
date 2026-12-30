import Link from 'next/link'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

import { GET_FAQ } from '../../faq'

import { FrameHeading, FrameSection } from './Frame'

/** The questions buyers ask before paying, as stacked cards. */
export function Questions(): JSX.Element {
  return (
    <FrameSection id="faq" labelledBy="get-faq-heading">
      <FrameHeading
        id="get-faq-heading"
        title="Frequently asked questions"
        text="Short answers to what people ask before they start."
        className="border-b-0 pb-0 sm:pb-0"
      />
      <Accordion className="mx-auto flex w-full max-w-3xl flex-col gap-2.5 px-5 pt-10">
        {GET_FAQ.map(item => (
          <AccordionItem
            key={item.question}
            value={item.question}
            className="border-border bg-muted/50 rounded-xl border px-5"
          >
            <AccordionTrigger className="text-foreground py-4 text-left text-[15px] font-medium hover:no-underline">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground pb-4 text-[14.5px] leading-relaxed">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="text-muted-foreground px-5 pt-7 pb-16 text-center text-[14.5px]">
        Something else?{' '}
        <Link href="/contact" className="text-foreground font-medium underline underline-offset-4">
          Talk to us
        </Link>
      </p>
    </FrameSection>
  )
}
