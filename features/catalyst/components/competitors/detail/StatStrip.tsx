'use client'

import type { ReactNode } from 'react'

import { useReveal } from '@/hooks/useReveal'

export interface StatStripItem {
  key: string
  content: ReactNode
}

/** Numbers side by side in one card; they wrap onto more rows when the card is narrow. */
export function StatStrip({ items }: { items: StatStripItem[] }): JSX.Element {
  const reveal = useReveal<HTMLDivElement>(`stats-${items[0]?.key ?? ''}`, true)
  return (
    <div
      {...reveal}
      className="cat-card-edge overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]"
    >
      {/* The -1px margins hide the outer edge of the dividers, whatever the number of rows. */}
      <ul className="-mt-px -ml-px flex flex-wrap">
        {items.map(({ key, content }) => (
          <li
            key={key}
            className="min-w-[150px] flex-1 basis-[150px] border-t border-l border-[var(--cat-border)] px-4 py-4 @2xl:px-5"
          >
            {content}
          </li>
        ))}
      </ul>
    </div>
  )
}
