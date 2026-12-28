import type { EngineChoice } from '@/features/catalyst/components/prompt-tracker/detail/overview/EngineTabs'

const TIME = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

function answerTime(iso: string | undefined): string {
  const date = new Date(iso || NaN)
  return Number.isNaN(date.getTime()) ? '' : TIME.format(date)
}

/** What the open answer does for your brand, and when it was given. */
export function AnswerStatus({ choice }: { choice: EngineChoice }): JSX.Element {
  const { result } = choice
  const named = Boolean(result?.mentioned)
  const label = result?.brandCited ? 'Mentions and cites you' : 'Mentions you'
  const time = answerTime(result?.checkedAt)
  return (
    <p className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--cat-ink-2)]">
      <span
        aria-hidden
        className={`h-2 w-2 rounded-full ${named ? 'bg-[#1e8a5c]' : 'bg-[var(--cat-ink-3)]'}`}
      />
      {named ? label : "Doesn't mention you"}
      {time && <span className="text-[var(--cat-ink-3)]">{time}</span>}
    </p>
  )
}
