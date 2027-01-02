'use client'

import Link from 'next/link'
import { useState } from 'react'

import { ChevronDown } from '@/features/site/components/icons'
import { GridCornerHandles, GridHandle } from '@/features/site/components/landing/home-grid'
import { MailLink } from '@/features/site/components/mail-link'
import { cn } from '@/features/site/lib/utils'
import { Reveal } from '@/features/site/components/motion/reveal'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

type FaqItem = { question: string; answer: string }

interface HomeFaqProps {
  /** readonly so an `as const` FAQ constant passes without a defensive copy.
   *  See the same note on LandingFaq — only mapped over, never mutated. */
  items: readonly FaqItem[]
}

interface FaqRowProps {
  item: FaqItem
  index: number
  isOpen: boolean
  onToggle: () => void
}

function FaqRow({ item, index, isOpen, onToggle }: FaqRowProps): JSX.Element {
  const panelId = `home-faq-panel-${index}`
  const buttonId = `home-faq-trigger-${index}`
  return (
    <StaggerItem
      as="li"
      className={cn(
        'rounded-lg transition-all duration-200',
        isOpen
          ? 'bg-card ring-primary/40 shadow-sm ring-1 shadow-black/5'
          : 'border-border hover:bg-muted/40 rounded-none border-b last:border-b-0',
      )}
    >
      <h3 className="text-foreground m-0 text-[15px] leading-snug font-medium">
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-5"
        >
          <span className="min-w-0 pr-2">{item.question}</span>
          <ChevronDown
            className={cn(
              'text-muted-foreground h-4 w-4 shrink-0 transition-transform duration-200',
              isOpen && 'rotate-180',
            )}
            aria-hidden
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={cn(
          'grid transition-[grid-template-rows] duration-200 ease-out',
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <p className="text-muted-foreground px-4 pr-10 pb-5 text-sm leading-relaxed sm:px-5">
            {item.answer}
          </p>
        </div>
      </div>
    </StaggerItem>
  )
}

export function HomeFaq({ items }: HomeFaqProps): JSX.Element {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="scroll-mt-20" aria-labelledby="home-faq-heading">
      <div className="border-border relative border-t">
        <GridCornerHandles top />
        <GridHandle className="-top-[3.5px] left-[40%] -ml-[3.5px] hidden lg:block" />
        <div className="lg:divide-border grid lg:grid-cols-[2fr_3fr] lg:divide-x">
          <div className="max-lg:border-border relative max-lg:border-b">
            <Reveal className="px-6 py-12 lg:px-12 lg:py-14">
              <p className="text-primary-ink text-[12px] font-semibold tracking-[0.18em] uppercase">
                FAQ
              </p>
              <h2
                id="home-faq-heading"
                className="text-foreground mt-3 max-w-sm text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
              >
                Frequently Asked Questions
              </h2>
              <div className="ring-border mt-8 max-w-sm divide-y divide-[var(--border)] rounded-xl bg-white ring-1">
                <div className="px-4 py-3.5">
                  <p className="text-foreground text-sm font-semibold">Still have a question?</p>
                  <MailLink
                    user="hello"
                    subject="Question about Signalor.ai"
                    className="text-primary-ink hover:text-primary-ink/80 mt-0.5 inline-block text-sm font-medium transition-colors"
                  >
                    Contact our support team
                  </MailLink>
                </div>
                <div className="px-4 py-3.5">
                  <p className="text-foreground text-sm font-semibold">Want a walkthrough?</p>
                  <Link
                    href="/contact-sales"
                    className="text-primary-ink hover:text-primary-ink/80 mt-0.5 inline-block text-sm font-medium transition-colors"
                  >
                    Talk to sales
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
          <div className="px-4 py-10 sm:px-8 lg:py-14 lg:pr-12">
            <Stagger as="ul" className="space-y-1">
              {items.map((item, index) => (
                <FaqRow
                  key={item.question}
                  item={item}
                  index={index}
                  isOpen={openIndex === index}
                  onToggle={() => setOpenIndex(openIndex === index ? null : index)}
                />
              ))}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  )
}
