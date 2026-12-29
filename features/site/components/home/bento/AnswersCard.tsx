import { AnswerRows } from './AnswerRows'
import { BentoCard } from './BentoCard'
import { SAMPLE_PROMPT } from './bento-sample'
import { ExampleTag } from './ExampleTag'

/** One buyer question and what each engine answered about the brand. */
export function AnswersCard(): JSX.Element {
  return (
    <BentoCard
      title="Every answer, on every engine"
      text="The questions your buyers ask, run on the top AI engines, with where you show up and where you don't."
    >
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-[13px]">Tracked prompt</p>
        <ExampleTag />
      </div>
      <p className="bg-muted text-foreground mt-3 rounded-xl px-3.5 py-3 text-[14px] leading-snug font-medium">
        {SAMPLE_PROMPT}
      </p>
      <div className="mt-4">
        <AnswerRows />
      </div>
    </BentoCard>
  )
}
