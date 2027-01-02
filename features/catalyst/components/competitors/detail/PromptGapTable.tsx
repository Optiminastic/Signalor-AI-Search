'use client'

import { useState } from 'react'

import {
  enginesIn,
  promptGapRows,
  type PromptGapRow,
} from '@/features/catalyst/competitor-analysis'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { PlaceChip } from '@/features/catalyst/components/competitors/detail/PlaceChip'
import { ShowMore } from '@/features/catalyst/components/competitors/detail/ShowMore'
import type { CompareTabBody } from '@/features/catalyst/components/competitors/detail/tab-props'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { ComparedAnswer } from '@/lib/api/competitor-analysis'

const FIRST_ROWS = 15

function Legend({ name }: { name: string }): JSX.Element {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--cat-ink-3)]">
      {(['rival', 'you'] as const).map(side => (
        <span key={side} className="flex items-center gap-1.5">
          <PlaceChip side={side} place={1} name={side === 'you' ? 'You' : name} />
          {side === 'you' ? 'You' : name}
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <PlaceChip side="you" place={null} name="Either brand" />
        Not named
      </span>
    </p>
  )
}

interface PlacesProps {
  engine: string
  answer: ComparedAnswer | undefined
  name: string
}

/** Both brands' place in one engine's answer; the engine is named here when the header is hidden. */
function Places({ engine, answer, name }: PlacesProps): JSX.Element {
  return (
    <td className="flex flex-wrap items-center gap-2 whitespace-nowrap @2xl:table-cell @2xl:py-2.5 @2xl:pr-4">
      <span className="flex w-[92px] items-center gap-1.5 text-[var(--cat-ink-2)] @2xl:hidden">
        <EngineLogo name={engineLabel(engine)} size={14} />
        {engineLabel(engine)}
      </span>
      {answer ? (
        <span className="flex gap-1">
          <PlaceChip side="rival" place={answer.rival} name={name} />
          <PlaceChip side="you" place={answer.you} name="You" />
        </span>
      ) : (
        <span className="text-[var(--cat-ink-3)]">No response</span>
      )}
    </td>
  )
}

function Row({
  row,
  engines,
  name,
  onRead,
}: {
  row: PromptGapRow
  engines: string[]
  name: string
  onRead: CompareTabBody['onRead']
}): JSX.Element {
  const answers = row.answers.filter((a): a is ComparedAnswer => a !== undefined)
  return (
    <tr className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[var(--cat-border)] py-3 align-middle @2xl:table-row">
      <th
        scope="row"
        className="col-span-2 text-left font-medium text-[var(--cat-ink)] @2xl:py-2.5 @2xl:pr-4"
      >
        {row.text}
      </th>
      {engines.map((engine, i) => (
        <Places key={engine} engine={engine} answer={row.answers[i]} name={name} />
      ))}
      <td className="col-span-2 whitespace-nowrap @2xl:py-2.5 @2xl:text-right">
        <button type="button" className={LINK} onClick={() => onRead(row.text, answers)}>
          Read responses
        </button>
      </td>
    </tr>
  )
}

function Head({ engines }: { engines: string[] }): JSX.Element {
  return (
    <thead className="hidden @2xl:table-header-group">
      <tr className="text-left text-[12px] text-[var(--cat-ink-3)]">
        <th scope="col" className="w-[38%] pr-4 pb-2 font-normal">
          Prompt
        </th>
        {engines.map(engine => (
          <th key={engine} scope="col" className="pr-4 pb-2 font-normal">
            <span className="flex items-center gap-1.5">
              <EngineLogo name={engineLabel(engine)} size={14} />
              {engineLabel(engine)}
            </span>
          </th>
        ))}
        <th scope="col">
          <span className="sr-only">Responses</span>
        </th>
      </tr>
    </thead>
  )
}

/** Every prompt with both brands' place in each AI engine's answer. */
export function PromptGapTable({
  data,
  onRead,
}: Pick<CompareTabBody, 'data' | 'onRead'>): JSX.Element {
  const [all, setAll] = useState(false)
  const rows = promptGapRows(data)
  const engines = enginesIn(data.answers)
  const shown = all ? rows : rows.slice(0, FIRST_ROWS)
  const { name } = data.rival
  return (
    <DetailCard
      title={`Prompts, biggest ${name} lead first`}
      note="Each brand's place among the tracked brands in the response"
      aside={<Legend name={name} />}
    >
      <div className="@container">
        <table className="block w-full border-collapse text-[12.5px] @2xl:table">
          <Head engines={engines} />
          <tbody className="block @2xl:table-row-group">
            {shown.map(row => (
              <Row key={row.id} row={row} engines={engines} name={name} onRead={onRead} />
            ))}
          </tbody>
        </table>
      </div>
      <ShowMore
        total={rows.length}
        first={FIRST_ROWS}
        noun="prompts"
        open={all}
        onToggle={() => setAll(!all)}
      />
    </DetailCard>
  )
}
