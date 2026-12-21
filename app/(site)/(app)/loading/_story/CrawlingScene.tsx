import type { CSSProperties } from 'react'

/** Skeleton line widths per mock page (percent of the card). */
const PAGES = [
  [70, 92, 84, 60],
  [55, 88, 76, 90],
  [80, 64, 94, 70],
]
const CHIPS = ['robots.txt', 'sitemap', 'pages']
/** Seconds between the scan sweeping one page and the next. */
const PAGE_STAGGER_S = 0.6

function PageCard({ lines, index }: { lines: number[]; index: number }): JSX.Element {
  const delay = { '--story-delay': `${index * PAGE_STAGGER_S}s` } as CSSProperties
  return (
    <div className="relative h-[118px] w-[96px] overflow-hidden rounded-lg border border-neutral-200 bg-white p-2.5">
      <span className="mb-2 block h-2 w-8 rounded-sm bg-neutral-300" />
      {lines.map((w, i) => (
        <span
          key={i}
          className="mb-1.5 block h-1.5 rounded-sm bg-neutral-200"
          style={{ width: `${w}%` }}
        />
      ))}
      <span className="story-scan bg-primary absolute inset-x-0 top-0 h-[2px]" style={delay} />
    </div>
  )
}

/** Crawling: page cards read by a red scan line; the files it fetches tick in below. */
export function CrawlingScene(): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-3">
        {PAGES.map((lines, i) => (
          <PageCard key={i} lines={lines} index={i} />
        ))}
      </div>
      <div className="flex gap-2">
        {CHIPS.map((chip, i) => (
          <span
            key={chip}
            className="story-pop rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[11px] text-neutral-500"
            style={{ '--story-delay': `${0.4 + i * PAGE_STAGGER_S}s` } as CSSProperties}
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  )
}
