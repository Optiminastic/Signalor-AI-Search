import { SAMPLE_PROMPTS } from '@/features/site/components/campaign/visuals/visual-sample'
import { VisualCard } from '@/features/site/components/campaign/visuals/VisualCard'
import { HomeTickBar } from '@/features/site/components/home/HomeTickBar'

const TICKS = 10

/** The questions buyers ask AI, and how many engines name the brand on each. */
export function PromptsVisual(): JSX.Element {
  return (
    <VisualCard title="Prompt tracker">
      <ul className="mt-2">
        {SAMPLE_PROMPTS.map(prompt => (
          <li
            key={prompt.question}
            className="border-border flex items-center justify-between gap-3 border-b py-3 last:border-b-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className="text-foreground text-[13px] leading-snug font-medium">
                {prompt.question}
              </p>
              <p className="text-muted-foreground mt-0.5 text-[12px]">{prompt.intent}</p>
            </div>
            <span className="flex shrink-0 items-center gap-2">
              <HomeTickBar value={prompt.named} label={prompt.question} ticks={TICKS} />
              <span className="text-foreground w-8 text-right text-[12.5px] font-semibold tabular-nums">
                {prompt.named}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </VisualCard>
  )
}
