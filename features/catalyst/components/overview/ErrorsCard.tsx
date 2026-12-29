'use client'

import Link from 'next/link'

import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { ErrorsSkeleton } from '@/features/catalyst/components/overview/skeletons/ErrorsSkeleton'
import type { ErrorSeverity, SiteError, SiteErrors } from '@/features/catalyst/overview-errors'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { SiteErrorsState } from '@/hooks/useSiteErrors'

const HELP =
  'Problems found by the latest crawl of your site, worst first. Critical ones can stop AI engines and search from reading your pages.'

const TONE: Record<ErrorSeverity, { label: string; text: string; dot: string }> = {
  critical: {
    label: 'Critical',
    text: 'text-[#b91c1c] dark:text-[#f87171]',
    dot: 'bg-[#dc2626] dark:bg-[#f87171]',
  },
  warning: {
    label: 'Warnings',
    text: 'text-[#b45309] dark:text-[#fbbf24]',
    dot: 'bg-[#d97706] dark:bg-[#fbbf24]',
  },
  notice: { label: 'Notices', text: 'text-[var(--cat-ink-2)]', dot: 'bg-[var(--cat-ink-3)]' },
}
const SEVERITIES: ErrorSeverity[] = ['critical', 'warning', 'notice']

function Counts({ errors }: { errors: SiteErrors }): JSX.Element {
  return (
    <dl className="grid grid-cols-3 gap-2">
      {SEVERITIES.map(s => (
        <div key={s} className="rounded-xl bg-[var(--cat-hover)]/60 px-3 py-2.5">
          <dt className="text-[11.5px] text-[var(--cat-ink-3)]">{TONE[s].label}</dt>
          <dd className={`text-[22px] leading-tight font-semibold tabular-nums ${TONE[s].text}`}>
            {errors[s]}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function ErrorList({ items }: { items: SiteError[] }): JSX.Element {
  if (items.length === 0) {
    return <p className="text-[12.5px] text-[var(--cat-ink-3)]">No errors in the latest crawl.</p>
  }
  return (
    <ul className="flex flex-col divide-y divide-[var(--cat-card-border)]">
      {items.map(e => (
        <li
          key={`${e.severity}-${e.text}`}
          className="flex items-start gap-2.5 py-2 first:pt-0 last:pb-0"
        >
          <span
            aria-hidden
            className={`mt-1.5 size-1.5 shrink-0 rounded-full ${TONE[e.severity].dot}`}
          />
          <span className="line-clamp-2 text-[12.5px] leading-snug text-[var(--cat-ink)]">
            <span className="sr-only">{TONE[e.severity].label}: </span>
            {e.text}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Footer({ errors, href }: { errors: SiteErrors; href: string }): JSX.Element {
  return (
    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cat-card-border)] pt-3 text-[12px] text-[var(--cat-ink-3)]">
      <span className="tabular-nums">
        {errors.brokenLinks} broken links · {errors.redirects} redirects · {errors.security}{' '}
        security
      </span>
      <Link href={href} className="font-medium text-[var(--cat-ink)] hover:underline">
        View all
      </Link>
    </div>
  )
}

function Heading({ errors }: { errors: SiteErrors | null }): JSX.Element {
  return (
    <div>
      <h2
        id="site-errors-title"
        className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
      >
        Site errors
        <InfoTip text={HELP} align="end" />
      </h2>
      <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
        {errors ? `${errors.pagesCrawled} pages crawled` : 'From the latest crawl of your site'}
      </p>
    </div>
  )
}

/** Site errors from the latest crawl: counts by severity, the worst findings, and link counts. */
export function ErrorsCard({ state }: { state: SiteErrorsState }): JSX.Element {
  const brandPath = useBrandPath()
  const errors = state.errors
  return (
    <section
      aria-labelledby="site-errors-title"
      className="@container flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading errors={errors} />
      <DataState
        isLoading={state.isLoading}
        skeleton={<ErrorsSkeleton />}
        isError={state.isError}
        isEmpty={!errors}
        emptyTitle="No crawl yet"
        emptyHint="Errors appear after the next analysis crawls your site."
      >
        {errors && (
          <>
            <div className="grid gap-4 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @2xl:items-start">
              <Counts errors={errors} />
              <ErrorList items={errors.top} />
            </div>
            <Footer errors={errors} href={brandPath('actions')} />
          </>
        )}
      </DataState>
    </section>
  )
}
