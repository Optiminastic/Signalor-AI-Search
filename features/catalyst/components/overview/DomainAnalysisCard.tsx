import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import {
  DOMAIN_CATEGORIES,
  type CategoryRow,
  type DomainAnalysis,
} from '@/features/catalyst/domain-categories'
import { Loader2 } from '@/lib/icons'

/** Categories drawn as tiles; the rest are listed in one line underneath. */
const TILES = 6
const SITES_NAMED = 2
const LOGO = 16
/** Each tile's own gradient (decoration: every tile is labelled). */
const GRADIENTS = [
  ['#ff8f84', '#f7c33f'],
  ['#f2d43a', '#5cc0d6'],
  ['#5aaef7', '#9be38a'],
  ['#9b8cf7', '#f59ac8'],
  ['#3cc7c0', '#c6e36b'],
  ['#f9a65a', '#f2788f'],
] as const
const HELP =
  'The sites cited in AI answers that name you, grouped by what kind of site they are. Each site is read from its homepage and classified by AI once, then kept.'

export interface DomainAnalysisView {
  data: DomainAnalysis
  isLoading: boolean
  isError: boolean
}

function gradient(index: number): string {
  const [from, to] = GRADIENTS[index % GRADIENTS.length] ?? GRADIENTS[0]
  return `linear-gradient(90deg, ${from}, ${to})`
}

/** 0% ... 100% with the bar split at the share and a marker above the split. */
function ShareBar({ share, index }: { share: number; index: number }): JSX.Element {
  const at = Math.max(4, Math.min(96, share))
  return (
    <div>
      <div className="relative mb-1.5 flex justify-between text-[11px] text-[var(--cat-ink-3)]">
        <span>0%</span>
        <span
          aria-hidden
          className="absolute top-0.5 -translate-x-1/2 border-x-[5px] border-t-[7px] border-x-transparent border-t-[var(--cat-ink-2)]"
          style={{ left: `${at}%` }}
        />
        <span>100%</span>
      </div>
      <div
        className="relative h-10 overflow-hidden rounded-full"
        style={{ background: gradient(index) }}
      >
        {/* The part past the share is washed out, split from the share by a hairline. */}
        <span
          className="absolute inset-y-0 right-0 bg-[var(--cat-card)]/55"
          style={{ left: `${at}%` }}
        />
        <span
          className="absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[var(--cat-ink-2)]"
          style={{ left: `${at}%` }}
        />
      </div>
    </div>
  )
}

function Tile({ row, index }: { row: CategoryRow; index: number }): JSX.Element {
  const { label } = DOMAIN_CATEGORIES[row.category]
  const named = row.domains.slice(0, SITES_NAMED)
  return (
    <li className="flex min-w-0 flex-col gap-4">
      <ShareBar share={row.share} index={index} />
      <p className="text-[44px] leading-none font-light tracking-tight text-[var(--cat-ink)] tabular-nums">
        {row.share}
        <span className="text-[var(--cat-ink-3)]">%</span>
      </p>
      <p className="text-[12.5px] leading-snug text-[var(--cat-ink-3)]">
        of citations of you come from{' '}
        <span className="font-medium text-[var(--cat-ink)]">{label}</span> sites
        {named.length > 0 && <> like {named.map(d => d.domain).join(', ')}</>}
      </p>
      <span className="flex items-center gap-1.5">
        {row.domains.slice(0, 4).map(d => (
          <span key={d.domain} title={d.domain}>
            <BrandFavicon domain={d.domain} name={d.domain} color="#a1a1aa" size={LOGO} />
          </span>
        ))}
        <span className="ml-1 text-[11.5px] text-[var(--cat-ink-3)] tabular-nums">
          {row.domains.length} {row.domains.length === 1 ? 'site' : 'sites'}
        </span>
      </span>
    </li>
  )
}

function Header({ data }: { data: DomainAnalysis }): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2
          id="overview-domains-heading"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Domain analysis
          <InfoTip text={HELP} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          What kind of sites are cited in AI answers that name you
        </p>
      </div>
      {data.categories.length > 0 && (
        <span className="shrink-0 rounded-md bg-[#d9f99d] px-2 py-0.5 text-[11.5px] font-medium text-[#3f6212] dark:bg-[#26391a] dark:text-[#bef264]">
          <span className="font-semibold">{data.categories.length}</span> categories ·{' '}
          {data.domainCount} sites
        </span>
      )}
    </div>
  )
}

/** Categories past the tiles, and how many sites are still being classified. */
function Footer({ data }: { data: DomainAnalysis }): JSX.Element | null {
  const rest = data.categories.slice(TILES)
  if (rest.length === 0 && data.pending === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--cat-card-border)] pt-3 text-[12px] text-[var(--cat-ink-3)]">
      {rest.length > 0 && (
        <span>
          +{rest.length} more:{' '}
          {rest.map(r => `${DOMAIN_CATEGORIES[r.category].label} ${r.share}%`).join(', ')}
        </span>
      )}
      {data.pending > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <Loader2 size={12} className="animate-spin" />
          Classifying {data.pending} more {data.pending === 1 ? 'site' : 'sites'}…
        </span>
      )}
    </div>
  )
}

/** What kind of sites cite you: a tile per leading category with its share bar and big number. */
export function DomainAnalysisCard({ view }: { view: DomainAnalysisView }): JSX.Element {
  const { data } = view
  return (
    <section
      aria-labelledby="overview-domains-heading"
      className="flex min-w-0 flex-col gap-5 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Header data={data} />
      <DataState
        isLoading={view.isLoading}
        isError={view.isError}
        isEmpty={data.categories.length === 0 && data.pending === 0}
        emptyTitle="No cited sites yet"
        emptyHint="Sites appear once AI names you in an answer and cites its sources."
      >
        <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {data.categories.slice(0, TILES).map((row, i) => (
            <Tile key={row.category} row={row} index={i} />
          ))}
        </ol>
        <Footer data={data} />
      </DataState>
    </section>
  )
}
