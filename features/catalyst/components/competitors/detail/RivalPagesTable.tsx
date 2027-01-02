'use client'

import { useState } from 'react'

import { plural, shortUrl } from '@/features/catalyst/competitor-analysis'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { ShowMore } from '@/features/catalyst/components/competitors/detail/ShowMore'
import type { CompareTabBody } from '@/features/catalyst/components/competitors/detail/tab-props'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import type { RivalPage } from '@/lib/api/competitor-analysis'

const FIRST_ROWS = 15
const MAX_PROMPTS = 3
/** Narrow: a labelled line under the page's address. Wide: a table cell. */
const CELL =
  'flex gap-3 align-top before:w-[112px] before:shrink-0 before:text-[var(--cat-ink-3)] before:content-[attr(data-label)] @2xl:table-cell @2xl:py-3 @2xl:pr-4 @2xl:before:hidden'
const PAGE_LINK = 'font-medium break-all text-[#2f6bd8] hover:underline dark:text-[#8ab4ff]'

function PageLink({ url }: { url: string }): JSX.Element {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer nofollow" className={PAGE_LINK}>
      {shortUrl(url)}
    </a>
  )
}

function YourPage({ url }: { url: string | null }): JSX.Element {
  if (url) return <PageLink url={url} />
  return (
    <span className="rounded-full bg-[rgba(224,74,61,0.12)] px-2 py-0.5 text-[12px] font-medium whitespace-nowrap text-[#a3271b] dark:text-[#ff9a90]">
      None used
    </span>
  )
}

function PromptList({ texts }: { texts: string[] }): JSX.Element {
  const more = texts.length - MAX_PROMPTS
  return (
    <>
      {texts.slice(0, MAX_PROMPTS).map(text => (
        <span key={text} className="block">
          {text}
        </span>
      ))}
      {more > 0 && <span className="text-[var(--cat-ink-3)]">And {more} more</span>}
    </>
  )
}

function Row({
  page,
  data,
  onRead,
}: { page: RivalPage } & Pick<CompareTabBody, 'data' | 'onRead'>): JSX.Element {
  const prompts = page.prompts.flatMap(id => data.prompts.filter(p => p.id === id))
  const answers = data.answers.filter(a => page.answers.includes(a.id))
  return (
    <tr className="flex flex-col gap-1.5 border-t border-[var(--cat-border)] py-3 text-[var(--cat-ink)] @2xl:table-row">
      <th scope="row" className="text-left align-top @2xl:py-3 @2xl:pr-4">
        <PageLink url={page.url} />
      </th>
      <td data-label="Used in" className={`${CELL} whitespace-nowrap tabular-nums`}>
        {plural(page.answers.length, 'response')}
      </td>
      <td data-label="AI engines" className={`${CELL} whitespace-nowrap tabular-nums`}>
        {page.engines.length} of {data.based_on.engines}
      </td>
      <td data-label="For these prompts" className={CELL}>
        <div className="min-w-0">
          <PromptList texts={prompts.map(p => p.text)} />
        </div>
      </td>
      <td data-label="Your page" className={CELL}>
        <YourPage url={page.your_page} />
      </td>
      <td className="align-top whitespace-nowrap @2xl:py-3 @2xl:text-right">
        <button
          type="button"
          className={LINK}
          onClick={() => onRead(`Responses that use ${shortUrl(page.url)}`, answers)}
        >
          Read responses
        </button>
      </td>
    </tr>
  )
}

const HEADS = ['Used in', 'AI engines', 'For these prompts', 'Your page', '']

function Head({ name }: { name: string }): JSX.Element {
  return (
    <>
      <colgroup className="hidden @2xl:table-column-group">
        <col className="w-[24%]" />
        <col className="w-[12%]" />
        <col className="w-[12%]" />
        <col className="w-[23%]" />
        <col className="w-[16%]" />
        <col className="w-[13%]" />
      </colgroup>
      <thead className="hidden @2xl:table-header-group">
        <tr className="text-left text-[12px] text-[var(--cat-ink-3)]">
          {[`${name} page`, ...HEADS].map(head => (
            <th key={head} scope="col" className="pr-4 pb-2 font-normal">
              {head || <span className="sr-only">Responses</span>}
            </th>
          ))}
        </tr>
      </thead>
    </>
  )
}

/** The competitor's pages AI links to, beside the page of yours it used for the same prompts. */
export function RivalPagesTable({
  data,
  onRead,
}: Pick<CompareTabBody, 'data' | 'onRead'>): JSX.Element {
  const [all, setAll] = useState(false)
  const shown = all ? data.pages : data.pages.slice(0, FIRST_ROWS)
  return (
    <DetailCard
      title={`${data.rival.name} pages AI cites`}
      note="And the page from your site AI used most for the same prompts"
    >
      <div className="@container">
        <table className="block w-full table-fixed border-collapse text-[12.5px] @2xl:table">
          <Head name={data.rival.name} />
          <tbody className="block @2xl:table-row-group">
            {shown.map(page => (
              <Row key={page.url} page={page} data={data} onRead={onRead} />
            ))}
          </tbody>
        </table>
      </div>
      <ShowMore
        total={data.pages.length}
        first={FIRST_ROWS}
        noun="pages"
        open={all}
        onToggle={() => setAll(!all)}
      />
    </DetailCard>
  )
}
