'use client'

import { useState } from 'react'

import { RIVAL_COLOR, YOU_COLOR, type SiteRow } from '@/features/catalyst/competitor-analysis'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { ShowMore } from '@/features/catalyst/components/competitors/detail/ShowMore'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'

const FIRST_ROWS = 10

interface SourceSitesCardProps {
  rows: SiteRow[]
  name: string
  selected: string
  onSelect: (site: string) => void
}

function Count({ value, max, color }: { value: number; max: number; color: string }): JSX.Element {
  return (
    <span className="flex items-center gap-2">
      <b className="w-5 font-semibold tabular-nums">{value}</b>
      <span
        aria-hidden
        className="cat-fill hidden h-1.5 rounded-full @md:block"
        style={{ width: `${(value / max) * 60}%`, background: color }}
      />
    </span>
  )
}

function Head({ name }: { name: string }): JSX.Element {
  return (
    <thead>
      <tr className="text-left align-bottom text-[12px] text-[var(--cat-ink-3)]">
        <th scope="col" className="w-[34%] px-2 pb-2 font-normal @2xl:w-[40%]">
          Site
        </th>
        <th scope="col" className="truncate pr-2 pb-2 font-normal" title={name}>
          {name}
        </th>
        <th scope="col" className="pr-3 pb-2 font-normal">
          You
        </th>
        <th scope="col" className="w-[84px]">
          <span className="sr-only">Pages</span>
        </th>
      </tr>
    </thead>
  )
}

interface SiteProps {
  row: SiteRow
  max: number
  selected: boolean
  onSelect: () => void
}

function Site({ row, max, selected, onSelect }: SiteProps): JSX.Element {
  return (
    <tr
      className={`border-t border-[var(--cat-border)] ${selected ? 'bg-[var(--cat-hover)]' : ''}`}
    >
      <th scope="row" className="px-2 py-2.5 text-left font-medium break-words">
        {row.site}
      </th>
      <td className="pr-3">
        <Count value={row.rival} max={max} color={RIVAL_COLOR} />
      </td>
      <td className="pr-3">
        <Count value={row.you} max={max} color={YOU_COLOR} />
      </td>
      <td className="pr-2 text-right whitespace-nowrap">
        <button
          type="button"
          aria-pressed={selected}
          aria-label={`See pages on ${row.site}`}
          className={LINK}
          onClick={onSelect}
        >
          See pages
        </button>
      </td>
    </tr>
  )
}

/** Each site and how many of its pages name either brand; picking one shows those pages. */
export function SourceSitesCard(props: SourceSitesCardProps): JSX.Element {
  const { rows, name, selected, onSelect } = props
  const [open, setOpen] = useState(false)
  const max = Math.max(1, ...rows.flatMap(r => [r.you, r.rival]))
  return (
    <DetailCard
      title="Outside sites in AI responses"
      note={`Pages that name each of you, biggest ${name} lead first`}
    >
      <table className="w-full table-fixed border-collapse text-[12.5px] text-[var(--cat-ink)]">
        <Head name={name} />
        <tbody>
          {(open ? rows : rows.slice(0, FIRST_ROWS)).map(row => (
            <Site
              key={row.site}
              row={row}
              max={max}
              selected={row.site === selected}
              onSelect={() => onSelect(row.site)}
            />
          ))}
        </tbody>
      </table>
      <ShowMore
        total={rows.length}
        first={FIRST_ROWS}
        noun="sites"
        open={open}
        onToggle={() => setOpen(!open)}
      />
    </DetailCard>
  )
}
