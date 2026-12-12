import type { BacklinkSummary } from '@/lib/api/backlinkProfile'

import { formatCount } from './profile-format'

interface Stat {
  label: string
  value: string
  of?: string
  help: string
}

function bigStats(s: BacklinkSummary): Stat[] {
  return [
    {
      label: 'Referring domains',
      value: formatCount(s.referring_domains),
      help: 'Different websites that link to this domain.',
    },
    {
      label: 'Backlinks',
      value: formatCount(s.backlinks),
      help: 'Every live link pointing to this domain, from all websites.',
    },
    {
      label: 'Domain authority',
      value: String(s.authority),
      of: 'of 100',
      help: 'DataForSEO rank: how strong the domain’s link profile is, 0 to 100.',
    },
    {
      label: 'Link spam score',
      value: String(s.link_spam_score),
      of: 'of 100',
      help: 'How spammy the links pointing here look on average. Lower is better.',
    },
  ]
}

function smallStats(s: BacklinkSummary): [string, string][] {
  return [
    ['Linking pages', formatCount(s.linking_pages)],
    ['Broken links', formatCount(s.broken_links)],
    ['Broken pages', formatCount(s.broken_pages)],
    ['Site spam score', `${s.site_spam_score} of 100`],
  ]
}

function BigStat({ stat }: { stat: Stat }): JSX.Element {
  return (
    <div title={stat.help}>
      <dt className="text-[12px] text-[var(--cat-ink-3)]">{stat.label}</dt>
      <dd className="mt-1 flex items-baseline gap-1.5">
        <span className="text-[26px] leading-none font-semibold text-[var(--cat-ink)] tabular-nums">
          {stat.value}
        </span>
        {stat.of && <span className="text-[12px] text-[var(--cat-ink-3)]">{stat.of}</span>}
      </dd>
    </div>
  )
}

/** The headline row (four big numbers) and the detail row under it. */
export function ProfileStats({ summary }: { summary: BacklinkSummary }): JSX.Element {
  return (
    <div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {bigStats(summary).map(s => (
          <BigStat key={s.label} stat={s} />
        ))}
      </dl>
      <dl className="mt-5 flex flex-wrap gap-x-7 gap-y-2 border-t border-[var(--cat-border)] pt-4 text-[13px]">
        {smallStats(summary).map(([label, value]) => (
          <div key={label} className="flex items-baseline gap-2">
            <dt className="text-[var(--cat-ink-3)]">{label}</dt>
            <dd className="font-semibold text-[var(--cat-ink)] tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
