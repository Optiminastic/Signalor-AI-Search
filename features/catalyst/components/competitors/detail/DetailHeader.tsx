'use client'

import type { ReactNode } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import { BrandDot } from '@/features/catalyst/components/competitors/detail/BrandDot'
import { YouBadge } from '@/features/catalyst/components/prompt-tracker/detail/overview/YouBadge'
import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { CompetitorCompare } from '@/lib/api/competitor-analysis'
import { ChevronRight } from '@/lib/icons'

interface DetailHeaderProps {
  data: CompetitorCompare
  onPickRival: (id: number) => void
  /** What the open tab's numbers are based on, and its filters. */
  children: ReactNode
}

function Breadcrumb({ name }: { name: string }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
      <TransitionLink
        href={brandPath('competitors')}
        className="shrink-0 text-[var(--cat-ink-3)] transition-colors hover:text-[var(--cat-ink)]"
      >
        Competitors
      </TransitionLink>
      <ChevronRight size={13} className="shrink-0 text-[var(--cat-ink-3)]" />
      <h1 className="truncate font-semibold text-[var(--cat-ink)]">{name}</h1>
    </nav>
  )
}

/** You against one competitor, with a switcher to the others. */
export function DetailHeader({ data, onPickRival, children }: DetailHeaderProps): JSX.Element {
  const rivals = data.brands.flatMap(b =>
    b.id === null ? [] : [{ value: String(b.id), label: b.name }],
  )
  return (
    <div className="cat-rise mb-2">
      <Breadcrumb name={data.rival.name} />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-[13px] font-medium text-[var(--cat-ink)]">
          <span className="flex min-w-0 items-center gap-2">
            <BrandDot side="you" />
            <span className="truncate">{data.you.name}</span>
            <YouBadge />
          </span>
          <span className="font-normal text-[var(--cat-ink-3)]">vs</span>
          <BrandDot side="rival" />
          <ToolbarSelect
            label="Competitor to compare with"
            value={String(data.rival.id)}
            options={rivals}
            onChange={id => onPickRival(Number(id))}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      </div>
    </div>
  )
}
