'use client'

import Link from 'next/link'
import { Fragment, useState } from 'react'

import {
  KIND_LABEL,
  badgeStatus,
  pageAction,
  pagePath,
} from '@/features/catalyst/components/cited-urls/cited-urls'
import { CitedPageSheet } from '@/features/catalyst/components/cited-urls/CitedPageSheet'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DraftPageButton } from '@/features/catalyst/components/DraftPageButton'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { ChangeStatusBadge } from '@/features/catalyst/components/overview/ChangeStatusBadge'
import { DomainTypeLabel } from '@/features/catalyst/components/overview/DomainTypeLabel'
import { overviewColor } from '@/features/catalyst/constants'
import type { DomainCategory } from '@/features/catalyst/domain-categories'
import { topicForCitedPage } from '@/features/catalyst/draft-topics'
import { engineLabel } from '@/features/catalyst/engine-logos'
import { typeOf, type DomainTypes } from '@/features/catalyst/overview-citation-changes'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { CitedUrl } from '@/lib/api/cited-urls'
import { ChevronDown, ChevronRight, ExternalLink } from '@/lib/icons'

interface CitedUrlsTableProps {
  rows: CitedUrl[]
  /** What kind of site each domain is, for those already classified. */
  types: DomainTypes
  /** False when there is nothing before the period to compare with. */
  compared: boolean
}

interface RowProps {
  row: CitedUrl
  type?: DomainCategory
  compared: boolean
  onInspect: (row: CitedUrl) => void
}

const LOGO = 20
const ENGINE = 16
const YOU = overviewColor(0)
const OTHERS = '#a1a1aa'
const TH = 'px-3 py-2.5 text-left text-[11.5px] font-medium text-[var(--cat-ink-3)]'
const TD = 'px-3 py-2.5 align-middle'

function KindChip({ kind }: { kind: CitedUrl['kind'] }): JSX.Element {
  const look =
    kind === 'owned'
      ? 'bg-[#e8f0fe] text-[#2756b8] dark:bg-[#1e2a44] dark:text-[#8fb3ff]'
      : 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]'
  return (
    <span className={`shrink-0 rounded px-1.5 py-px text-[10.5px] font-medium ${look}`}>
      {KIND_LABEL[kind]}
    </span>
  )
}

/** The site's type, then the page's address as a link. */
function AddressLine({ row, type }: Pick<RowProps, 'row' | 'type'>): JSX.Element {
  const path = pagePath(row.url)
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[11.5px] text-[var(--cat-ink-3)]">
      {type && (
        <>
          <span className="shrink-0">
            <DomainTypeLabel category={type} />
          </span>
          <span aria-hidden>·</span>
        </>
      )}
      <a
        href={row.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-w-0 items-center gap-1 hover:text-[var(--cat-ink)]"
      >
        <span className="truncate">
          {row.domain}
          {path === '/' ? '' : path}
        </span>
        <ExternalLink size={11} className="shrink-0" aria-hidden />
      </a>
    </span>
  )
}

/** Logo, the page's title (or path) with whose page it is, then the site's type and address. */
function PageCell({ row, type }: Pick<RowProps, 'row' | 'type'>): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <BrandFavicon
        domain={row.domain}
        name={row.domain}
        color={row.kind === 'owned' ? YOU : OTHERS}
        size={LOGO}
      />
      <span className="min-w-0">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-[var(--cat-ink)]">
            {row.title || pagePath(row.url)}
          </span>
          <KindChip kind={row.kind} />
        </span>
        <AddressLine row={row} type={type} />
      </span>
    </span>
  )
}

/** Citations in the period, with the previous period's count underneath. */
function CitationsCell({ row, compared }: Pick<RowProps, 'row' | 'compared'>): JSX.Element {
  return (
    <span className="flex flex-col items-end leading-tight tabular-nums">
      <span className="font-semibold text-[var(--cat-ink)]">{row.citations}</span>
      {compared && <span className="text-[11px] text-[var(--cat-ink-3)]">was {row.previous}</span>}
    </span>
  )
}

function EnginesCell({ engines }: { engines: string[] }): JSX.Element {
  return (
    <span className="flex flex-wrap items-center gap-1">
      {engines.map(engine => (
        <EngineLogo key={engine} name={engineLabel(engine)} size={ENGINE} />
      ))}
    </span>
  )
}

function ActionCell({ row, onInspect }: Pick<RowProps, 'row' | 'onInspect'>): JSX.Element {
  const brandPath = useBrandPath()
  const action = pageAction(row)
  const topic = topicForCitedPage(row)
  return (
    <span className="flex items-center justify-end gap-3">
      <button
        type="button"
        onClick={() => onInspect(row)}
        className="text-[12.5px] font-medium whitespace-nowrap text-[var(--cat-ink)] underline-offset-2 hover:underline"
      >
        Why cited
      </button>
      {topic && <DraftPageButton topic={topic} />}
      <Link
        href={`${brandPath(action.page)}${action.query}`}
        className="text-[12.5px] font-medium whitespace-nowrap text-[var(--cat-ink)] underline-offset-2 hover:underline"
      >
        {action.label}
      </Link>
    </span>
  )
}

/** The prompts whose answers cite the page, shown when its row is opened. */
function PromptsRow({ row }: { row: CitedUrl }): JSX.Element {
  return (
    <tr className="bg-[var(--cat-hover)]/40">
      <td />
      <td colSpan={5} className="px-3 pt-1 pb-3 text-[12.5px] text-[var(--cat-ink-2)]">
        <p className="mb-1 text-[11.5px] text-[var(--cat-ink-3)]">
          Cited in {row.answers} {row.answers === 1 ? 'response' : 'responses'}, for prompts like:
        </p>
        <ul className="flex flex-col gap-0.5">
          {row.prompts.map(prompt => (
            <li key={prompt}>“{prompt}”</li>
          ))}
        </ul>
      </td>
    </tr>
  )
}

function Row({ row, type, compared, onInspect }: RowProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const Chevron = open ? ChevronDown : ChevronRight
  return (
    <Fragment>
      <tr className="border-t border-[var(--cat-card-border)] text-[13px] transition-colors hover:bg-[var(--cat-hover)]/60">
        <td className={`${TD} w-10`}>
          <button
            type="button"
            aria-expanded={open}
            aria-label={open ? 'Hide prompts' : 'Show prompts'}
            className="grid size-6 place-items-center rounded text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)]"
            onClick={() => setOpen(v => !v)}
          >
            <Chevron size={14} />
          </button>
        </td>
        <td className={`${TD} max-w-0`}>
          <PageCell row={row} type={type} />
        </td>
        <td className={`${TD} text-right`}>
          <CitationsCell row={row} compared={compared} />
        </td>
        <td className={TD}>
          <EnginesCell engines={row.engines} />
        </td>
        {compared && (
          <td className={TD}>
            {row.status && <ChangeStatusBadge status={badgeStatus(row.status)} />}
          </td>
        )}
        <td className={`${TD} text-right`}>
          <ActionCell row={row} onInspect={onInspect} />
        </td>
      </tr>
      {open && <PromptsRow row={row} />}
    </Fragment>
  )
}

/** Cited pages: page, citations then and now, engines, status and the next step. */
export function CitedUrlsTable({ rows, types, compared }: CitedUrlsTableProps): JSX.Element {
  const [inspecting, setInspecting] = useState<CitedUrl | null>(null)
  return (
    <>
      <table className={`w-full table-fixed ${compared ? 'min-w-[900px]' : 'min-w-[780px]'}`}>
        <thead>
          <tr>
            <th className={`${TH} w-10`}>
              <span className="sr-only">Prompts</span>
            </th>
            <th className={TH}>Cited page</th>
            <th className={`${TH} w-[90px] text-right`}>Citations</th>
            <th className={`${TH} w-[140px]`}>AI engines</th>
            {compared && <th className={`${TH} w-[120px]`}>Status</th>}
            <th className={`${TH} w-[230px] text-right`}>Next step</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <Row
              key={row.url}
              row={row}
              type={typeOf(types, row.domain)}
              compared={compared}
              onInspect={setInspecting}
            />
          ))}
        </tbody>
      </table>
      {inspecting && <CitedPageSheet row={inspecting} onClose={() => setInspecting(null)} />}
    </>
  )
}
