import { dayOf, enginesIn, gapTiles, plural } from '@/features/catalyst/competitor-analysis'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { excerpt } from '@/features/catalyst/components/competitors/detail/excerpt'
import { PromptGapTable } from '@/features/catalyst/components/competitors/detail/PromptGapTable'
import { StatStrip } from '@/features/catalyst/components/competitors/detail/StatStrip'
import type { CompareTabBody } from '@/features/catalyst/components/competitors/detail/tab-props'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { ComparedAnswer, CompetitorCompare } from '@/lib/api/competitor-analysis'

interface MissingProps {
  data: CompetitorCompare
  missing: ComparedAnswer[]
}

function MissingByEngine({ data, missing }: MissingProps): JSX.Element {
  const rows = enginesIn(data.answers).map(engine => ({
    engine,
    missing: missing.filter(a => a.engine === engine).length,
    total: data.answers.filter(a => a.engine === engine).length,
  }))
  return (
    <DetailCard
      title="Where you are missing, by AI engine"
      note={`Responses that name ${data.rival.name} and leave you out`}
    >
      <ul className="text-[12.5px] text-[var(--cat-ink)]">
        {rows.map(row => (
          <li
            key={row.engine}
            className="flex items-center gap-3 border-t border-[var(--cat-border)] py-2.5"
          >
            <span className="flex w-[104px] shrink-0 items-center gap-2">
              <EngineLogo name={engineLabel(row.engine)} size={16} />
              {engineLabel(row.engine)}
            </span>
            <span aria-hidden className="h-1.5 min-w-0 flex-1 rounded-full bg-[var(--cat-track)]">
              <span
                className="cat-fill block h-full rounded-full bg-[#2f6bd8]"
                style={{ width: `${(100 * row.missing) / row.total}%` }}
              />
            </span>
            <span className="shrink-0 tabular-nums">
              <b className="font-semibold">{row.missing}</b> of {row.total}
            </span>
          </li>
        ))}
      </ul>
    </DetailCard>
  )
}

interface ExampleProps {
  data: CompetitorCompare
  answer: ComparedAnswer
}

/** The words around the competitor's name in one answer. */
function Example({ data, answer }: ExampleProps): JSX.Element {
  const words = excerpt(answer.text, [data.rival.name, data.rival.domain])
  return (
    <figure className="rounded-xl border border-[var(--cat-card-border)] p-4 text-[12.5px]">
      <figcaption className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 gap-2 text-[var(--cat-ink)]">
          <EngineLogo name={engineLabel(answer.engine)} size={16} />
          <span className="font-medium">
            {data.prompts.find(p => p.id === answer.prompt)?.text}
          </span>
        </span>
        <span className="shrink-0 text-[var(--cat-ink-3)]">{dayOf(answer.checked_at)}</span>
      </figcaption>
      <blockquote className="mt-2 leading-relaxed text-[var(--cat-ink-2)]">
        {words.before}
        <mark className="rounded bg-[rgba(47,107,216,0.14)] px-0.5 font-semibold text-[#1f4fa8] dark:text-[#8ab4ff]">
          {words.hit}
        </mark>
        {words.after}
      </blockquote>
    </figure>
  )
}

function SaidCard({
  data,
  missing,
  onRead,
}: MissingProps & Pick<CompareTabBody, 'onRead'>): JSX.Element {
  const [example] = missing
  const { name } = data.rival
  if (!example) {
    return (
      <DetailCard title="What AI said" note={`Responses that name ${name} and leave you out`}>
        <p className="text-[12.5px] text-[var(--cat-ink-2)]">
          None in this period. Whenever AI names {name}, it names you too.
        </p>
      </DetailCard>
    )
  }
  return (
    <DetailCard
      title="What AI said"
      note={`One of ${plural(missing.length, 'response')} that ${missing.length === 1 ? 'leaves' : 'leave'} you out`}
      aside={
        <button
          type="button"
          className={LINK}
          onClick={() => onRead(`Responses that name ${name}, not you`, missing)}
        >
          {missing.length === 1 ? 'Read it' : `Read all ${missing.length}`}
        </button>
      }
    >
      <Example data={data} answer={example} />
    </DetailCard>
  )
}

/** The prompts where the competitor is named and you are not, and what AI said instead. */
export function PromptGapTab({ data, onRead }: CompareTabBody): JSX.Element {
  const { name } = data.rival
  const tiles = gapTiles(data.answers, name)
  const missing = tiles.find(t => t.gap === 'missing')?.answers ?? []
  return (
    <>
      <StatStrip
        items={tiles.map(tile => ({
          key: tile.gap,
          content: (
            <>
              <p className="text-[12.5px] text-[var(--cat-ink-2)]">{tile.label}</p>
              <p className="mt-1.5 text-[12.5px] text-[var(--cat-ink-3)]">
                <b className="mr-1.5 text-[21px] leading-none font-bold text-[var(--cat-ink)] tabular-nums">
                  {tile.answers.length}
                </b>
                {tile.answers.length === 1 ? 'response' : 'responses'}
              </p>
              <p className="mt-1 text-[12.5px] text-[var(--cat-ink-3)]">{tile.note}</p>
            </>
          ),
        }))}
      />
      <PromptGapTable data={data} onRead={onRead} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @4xl:grid-cols-2">
        <MissingByEngine data={data} missing={missing} />
        <SaidCard data={data} missing={missing} onRead={onRead} />
      </div>
    </>
  )
}
