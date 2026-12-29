import { VisualCard } from '@/features/site/components/campaign/visuals/VisualCard'
import { AnswerRows } from '@/features/site/components/home/bento/AnswerRows'

/** Which engines name the brand for one question. */
export function AnswersVisual(): JSX.Element {
  return (
    <VisualCard title="Answers by engine" className="flex flex-col">
      <div className="mt-2 -mb-2.5 grid h-full">
        <AnswerRows />
      </div>
    </VisualCard>
  )
}
