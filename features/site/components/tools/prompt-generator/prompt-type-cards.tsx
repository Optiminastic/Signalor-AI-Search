import type { LucideIcon } from '@/features/site/components/icons'
import { Compass, Lightbulb, Search, Star } from '@/features/site/components/icons'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { Reveal } from '@/features/site/components/motion/reveal'
import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

interface PromptType {
  title: string
  label: string
  body: string
  example: string
  icon: LucideIcon
}

const TYPES: PromptType[] = [
  {
    title: 'Discovery',
    label: 'Best-in-category',
    body: 'Shortlist questions from buyers who do not know you yet. Your brand is left out on purpose.',
    example: 'What is the best running shoe for beginners?',
    icon: Search,
  },
  {
    title: 'Comparison',
    label: 'Versus and alternatives',
    body: 'Where buyers weigh you against a competitor before they decide.',
    example: 'Acme vs Bolt: which is better for beginners?',
    icon: Compass,
  },
  {
    title: 'Problem',
    label: 'How do I…',
    body: 'Questions that start from a need, not a product.',
    example: 'How do I choose a running shoe for beginners?',
    icon: Lightbulb,
  },
  {
    title: 'Brand',
    label: 'Is it any good?',
    body: 'Reputation, price and fit questions about you, asked directly.',
    example: 'What are the pros and cons of Acme?',
    icon: Star,
  },
]

/** The four prompt types as /tools-style cards, each with an example prompt. */
export function PromptTypeCards(): React.JSX.Element {
  return (
    <section aria-labelledby="prompt-types" className="border-border relative border-t">
      <GridCornerHandles top />
      <Reveal className="px-6 pt-14 lg:px-12 lg:pt-16">
        <p className="text-primary-ink text-[12px] font-semibold tracking-[0.18em] uppercase">
          What you get
        </p>
        <h2
          id="prompt-types"
          className="text-foreground mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          A balanced set across four prompt types
        </h2>
        <p className="text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed">
          Tracking only your brand name hides the questions where you are missing.
        </p>
      </Reveal>
      <Stagger
        as="ul"
        className="grid gap-5 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-12 lg:pb-16"
      >
        {TYPES.map(type => (
          <StaggerItem
            as="li"
            key={type.title}
            className="ring-border flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 shadow-black/5"
          >
            <div className="border-border bg-muted/50 border-b p-4" aria-hidden>
              <div className="ring-border rounded-lg bg-white p-3 shadow-xs ring-1">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
                  {type.label}
                </p>
                <p className="text-foreground mt-2 text-[13px] leading-snug">{type.example}</p>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2.5">
                <span className="bg-primary/10 grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                  <type.icon className="text-primary-ink h-[18px] w-[18px]" aria-hidden />
                </span>
                <h3 className="text-foreground text-[17px] font-semibold tracking-tight">
                  {type.title}
                </h3>
              </div>
              <p className="text-muted-foreground mt-3 text-sm leading-relaxed">{type.body}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
