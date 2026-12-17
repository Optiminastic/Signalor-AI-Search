'use client'

import type { AnchorRow } from '@/lib/api/backlinkExplorer'

import { formatCount, shortDate } from '../profile/profile-format'

import { readable, Tag } from './ExplorerBits'
import { ExplorerPanel } from './ExplorerPanel'
import { numericColumn, type ExplorerColumn } from './ExplorerTable'
import { NavLink } from './NavLink'
import type { BacklinkNav } from './useBacklinkNav'

const LABELS: Record<AnchorRow['label'], { text: string; tone: 'neutral' | 'good' | 'bad' }> = {
  spam: { text: 'Spammy', tone: 'bad' },
  branded: { text: 'Branded', tone: 'good' },
  url: { text: 'URL', tone: 'neutral' },
  generic: { text: 'Generic', tone: 'neutral' },
  keyword: { text: 'Keyword', tone: 'neutral' },
  empty: { text: 'Empty', tone: 'neutral' },
}

/** A count that opens the matching backlinks, or plain text for an empty anchor. */
function CountLink({
  nav,
  row,
  perDomain,
  value,
}: {
  nav: BacklinkNav
  row: AnchorRow
  perDomain: boolean
  value: number
}): JSX.Element {
  if (!row.anchor) return <>{formatCount(value)}</>
  const filters: Record<string, string> = { anchor: row.anchor }
  if (perDomain) filters.per_domain = '1'
  return <NavLink href={nav.href({ tab: 'backlinks', filters })}>{formatCount(value)}</NavLink>
}

function columns(nav: BacklinkNav): ExplorerColumn<AnchorRow>[] {
  return [
    {
      key: 'anchor',
      label: 'Anchor text',
      render: r => (
        <span className="flex min-w-[240px] flex-wrap items-center gap-2">
          <span className={r.anchor ? '' : 'text-[var(--cat-ink-3)] italic'}>
            {r.anchor ? readable(r.anchor) : 'Empty anchor'}
          </span>
          <Tag tone={LABELS[r.label].tone}>{LABELS[r.label].text}</Tag>
        </span>
      ),
      csv: r => r.anchor,
    },
    {
      key: 'backlinks',
      label: 'Backlinks',
      numeric: true,
      sort: 'backlinks',
      render: r => <CountLink nav={nav} row={r} perDomain={false} value={r.backlinks} />,
      csv: r => r.backlinks,
    },
    {
      key: 'domains',
      label: 'Domains',
      numeric: true,
      sort: 'domains',
      render: r => <CountLink nav={nav} row={r} perDomain value={r.domains} />,
      csv: r => r.domains,
    },
    numericColumn<AnchorRow>({
      key: 'first_seen',
      label: 'First seen',
      sort: 'newest',
      get: r => r.first_seen,
      render: r => shortDate(r.first_seen),
    }),
  ]
}

/** Anchors tab: the words other sites use to link here, with spammy ones flagged. */
export function AnchorsExplorer(): JSX.Element {
  return (
    <ExplorerPanel<'anchors', AnchorRow>
      section="anchors"
      columns={columns}
      searchPlaceholder="Filter by anchor"
      emptyHint="No anchors match this filter."
    />
  )
}
