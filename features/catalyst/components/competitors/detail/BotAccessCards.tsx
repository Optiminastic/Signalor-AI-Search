'use client'

import { useState } from 'react'

import { botRows, type BotRow } from '@/features/catalyst/competitor-analysis'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { ShowMore } from '@/features/catalyst/components/competitors/detail/ShowMore'
import type { CompetitorAudit } from '@/lib/api/competitor-analysis'
import { Check, X } from '@/lib/icons'

const FIRST_ROWS = 6

function Access({ value }: { value: boolean | null }): JSX.Element {
  if (value === null) return <span className="text-[var(--cat-ink-3)]">Not checked</span>
  const Icon = value ? Check : X
  return (
    <span
      className={`inline-flex items-center gap-1 font-medium ${value ? 'text-[#17784c] dark:text-[#5fd39b]' : 'text-[#b3261e] dark:text-[#ff9a90]'}`}
    >
      <Icon size={14} aria-hidden />
      {value ? 'Allowed' : 'Blocked'}
    </span>
  )
}

function Rules({ data, name }: { data: CompetitorAudit; name: string }): JSX.Element {
  const shown = [
    { title: 'On your site', text: data.you?.robots_rules },
    { title: `On ${name}'s site`, text: data.rival?.robots_rules },
  ].filter(rule => rule.text)
  return (
    <DetailCard title="The robots.txt rules" note="The lines that keep AI bots out, as written">
      {shown.length === 0 && (
        <p className="text-[12.5px] text-[var(--cat-ink-2)]">
          Neither robots.txt shuts an AI bot out. A bot marked Blocked was refused when it visited.
        </p>
      )}
      <div className="space-y-4">
        {shown.map(rule => (
          <div key={rule.title}>
            <h3 className="mb-1.5 text-[12.5px] font-medium text-[var(--cat-ink)]">{rule.title}</h3>
            <pre className="rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-hover)] p-3 font-mono text-[12px] leading-relaxed break-words whitespace-pre-wrap text-[var(--cat-ink)]">
              {rule.text}
            </pre>
          </div>
        ))}
      </div>
    </DetailCard>
  )
}

interface BotTableProps {
  rows: BotRow[]
  name: string
}

function BotTable({ rows, name }: BotTableProps): JSX.Element {
  return (
    <table className="w-full table-fixed border-collapse text-[12.5px] text-[var(--cat-ink)]">
      <thead>
        <tr className="text-left text-[12px] text-[var(--cat-ink-3)]">
          {[
            { head: 'AI bot', width: 'w-[40%] @2xl:w-[28%]' },
            { head: 'Used by', width: 'hidden @2xl:table-cell' },
            { head: 'You', width: '' },
            { head: name, width: '' },
          ].map(({ head, width }, i) => (
            <th key={i} scope="col" className={`truncate pr-3 pb-2 font-normal ${width}`}>
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.bot} className="border-t border-[var(--cat-border)]">
            <th scope="row" className="py-2.5 pr-3 text-left font-medium break-words">
              {row.bot}
            </th>
            <td className="hidden pr-3 text-[var(--cat-ink-3)] @2xl:table-cell">{row.engine}</td>
            <td className="pr-3">
              <Access value={row.you} />
            </td>
            <td>
              <Access value={row.rival} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

interface BotAccessCardsProps {
  data: CompetitorAudit
  name: string
}

/** Which AI bots each site lets in, and the rules that keep them out. */
export function BotAccessCards({ data, name }: BotAccessCardsProps): JSX.Element | null {
  const [open, setOpen] = useState(false)
  const rows = botRows(data.you, data.rival)
  if (rows.length === 0) return null
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 @4xl:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
      <DetailCard title="AI bot access" note="Which AI bots each site lets in">
        <BotTable rows={open ? rows : rows.slice(0, FIRST_ROWS)} name={name} />
        <ShowMore
          total={rows.length}
          first={FIRST_ROWS}
          noun="bots"
          open={open}
          onToggle={() => setOpen(!open)}
        />
      </DetailCard>
      <Rules data={data} name={name} />
    </div>
  )
}
