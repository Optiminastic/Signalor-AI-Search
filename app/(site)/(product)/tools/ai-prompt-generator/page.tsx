import { MarketingShell } from '@/features/landing/components/MarketingShell'
import { PageBackdrop } from '@/features/site/components/contact-sales/page-backdrop'
import { HomeFaq } from '@/features/site/components/landing/home-faq'
import { GridCornerHandles } from '@/features/site/components/landing/home-grid'
import { RiseIn } from '@/features/site/components/motion/rise-in'
import { AiPromptGuide } from '@/features/site/components/tools/ai-prompt-guide'
import { PromptTool } from '@/features/site/components/tools/prompt-generator/prompt-tool'
import { PromptTypeCards } from '@/features/site/components/tools/prompt-generator/prompt-type-cards'
import { AI_PROMPT_GENERATOR_FAQ } from '@/features/site/lib/tool-faqs'

export default function AiPromptGeneratorPage(): React.JSX.Element {
  return (
    <MarketingShell backdrop>
      <div className="relative">
        <PageBackdrop />
        <div className="border-border relative mx-auto max-w-6xl border-x">
          <GridCornerHandles top bottom />
          <section className="relative overflow-hidden px-6 pt-14 pb-16 md:pt-20 md:pb-20 lg:px-12">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_0%,rgba(224,74,61,0.06),transparent_70%)]"
            />
            <div className="relative mx-auto max-w-3xl text-center">
              <div className="bg-card ring-border mx-auto flex w-fit items-center gap-2 rounded-full px-3 py-1 shadow-sm ring-1 shadow-black/5">
                <span className="bg-primary h-1.5 w-1.5 rounded-full" aria-hidden />
                <span className="text-foreground text-sm">Free tool · no sign-up required</span>
              </div>
              <h1 className="site-hero-enter text-foreground mt-8 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Free AI prompt generator
              </h1>
              <p className="site-hero-enter-late text-muted-foreground mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-balance">
                Turn your brand and category into the questions buyers ask ChatGPT, Gemini,
                Perplexity and Claude. Built in your browser, nothing is stored.
              </p>
            </div>
            <RiseIn className="relative mt-12">
              <PromptTool />
            </RiseIn>
          </section>
          <PromptTypeCards />
          <AiPromptGuide />
          <HomeFaq items={AI_PROMPT_GENERATOR_FAQ} />
        </div>
      </div>
    </MarketingShell>
  )
}
