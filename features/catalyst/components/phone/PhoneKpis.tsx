'use client'

import { useRef, useState } from 'react'

import { PhoneKpiCard } from '@/features/catalyst/components/phone/PhoneKpiCard'
import { kpiSource } from '@/features/catalyst/kpi-source'
import { phoneKpis } from '@/features/catalyst/phone-kpis'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { Kpi } from '@/hooks/useOverviewKpis'
import { cn } from '@/lib/utils'

/** Which card is in front. The end of the row always means the last one. */
function cardInFront(row: HTMLElement): number {
  const [first, second] = Array.from(row.children) as HTMLElement[]
  if (!first || !second) return 0
  if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) return row.children.length - 1
  return Math.round(row.scrollLeft / (second.offsetLeft - first.offsetLeft))
}

/** The key numbers side by side: swipe for the next one, whose edge is always showing. */
export function PhoneKpis({ kpis }: { kpis: Kpi[] }): JSX.Element {
  const brandPath = useBrandPath()
  const row = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(0)
  const shown = phoneKpis(kpis)
  return (
    <section aria-label="Key numbers">
      <ul
        ref={row}
        onScroll={() => row.current && setAt(cardInFront(row.current))}
        className="relative flex snap-x snap-mandatory scroll-px-3.5 gap-3 overflow-x-auto px-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {shown.map(kpi => {
          const source = kpiSource(kpi.key)
          return (
            <li key={kpi.key} className="w-[74%] max-w-[320px] shrink-0 snap-start">
              <PhoneKpiCard kpi={kpi} source={{ ...source, href: brandPath(source.path) }} />
            </li>
          )
        })}
      </ul>
      <div aria-hidden className="flex justify-center gap-1.5 pt-3 pb-4">
        {shown.map((kpi, i) => (
          <span
            key={kpi.key}
            className={cn(
              'h-[7px] rounded-full transition-[width,background-color] duration-200',
              i === at ? 'bg-primary w-5' : 'w-[7px] bg-[var(--cat-track)]',
            )}
          />
        ))}
      </div>
    </section>
  )
}
