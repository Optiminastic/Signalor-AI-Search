import { longDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import {
  allAnswers,
  firstOfAll,
  type EngineRow,
  type PromptAnswers,
  type RivalRow,
} from '@/features/catalyst/prompt-performance'

interface SummaryCardProps {
  data: PromptAnswers
  engines: EngineRow[]
  rivals: RivalRow[]
}

function answersOf(n: number): string {
  return `${n} ${n === 1 ? 'response' : 'responses'}`
}

function mentionSentence(data: PromptAnswers, hasRivals: boolean): string {
  const answers = allAnswers(data.points)
  const name = data.brands.find(b => b.isBrand)?.name ?? 'your brand'
  const mentioned = answers.filter(r => r.mentioned).length
  if (mentioned === 0)
    return `AI did not mention ${name} in any of the ${answersOf(answers.length)}.`
  const lead = `AI mentioned ${name} in ${mentioned} of ${answersOf(answers.length)}`
  return hasRivals
    ? `${lead} and named it before every tracked competitor in ${firstOfAll(data)}.`
    : `${lead}.`
}

function rivalSentence(top: RivalRow | undefined): string {
  if (!top || top.rival === 0) return ''
  return `${top.name} comes before you in ${answersOf(top.rival)}.`
}

/** Engines that never mention you, when others do. */
function silentSentence(engines: EngineRow[]): string {
  const asked = engines.filter(e => e.answers > 0)
  const silent = asked.filter(e => e.mentioned === 0)
  if (silent.length === 0 || silent.length === asked.length) return ''
  const names = silent.map(e => e.label).join(' and ')
  return silent.length > 2
    ? `${silent.length} engines did not mention you.`
    : `${names} did not mention you.`
}

function basis({ points }: PromptAnswers): string {
  const first = points[0]
  const last = points[points.length - 1]
  if (!first || !last) return ''
  if (first === last) return `Based on the responses from ${longDate(first.time)}.`
  return `Based on the responses from ${points.length} days, ${longDate(first.time)} to ${longDate(last.time)}. Each AI engine's latest response of a day counts once.`
}

/** The whole tab in two or three sentences. */
export function SummaryCard({ data, engines, rivals }: SummaryCardProps): JSX.Element {
  const sentences = [
    mentionSentence(data, rivals.length > 0),
    rivalSentence(rivals[0]),
    silentSentence(engines),
  ].filter(Boolean)
  return (
    <section className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5">
      <p className="text-[15px] leading-relaxed font-semibold text-[var(--cat-ink)] tabular-nums">
        {sentences.join(' ')}
      </p>
      <p className="mt-1 text-[12.5px] text-[var(--cat-ink-3)] tabular-nums">{basis(data)}</p>
    </section>
  )
}
