'use client'

import { shortUrl, type AuditRow } from '@/features/catalyst/competitor-analysis'
import { BrandDot } from '@/features/catalyst/components/competitors/detail/BrandDot'
import { SideSheet } from '@/features/catalyst/components/SideSheet'
import type { AuditSide, CompetitorAudit } from '@/lib/api/competitor-analysis'

interface AuditSheetProps {
  row: AuditRow
  data: CompetitorAudit
  name: string
  onClose: () => void
}

function ChecksTable({ row, name }: { row: AuditRow; name: string }): JSX.Element {
  return (
    <table className="w-full table-fixed border-collapse text-[12.5px] text-[var(--cat-ink)]">
      <thead>
        <tr className="text-left text-[12px] text-[var(--cat-ink-3)]">
          <th scope="col" className="w-[44%] pr-3 pb-2 font-normal">
            What we checked
          </th>
          <th scope="col" className="pr-3 pb-2 font-normal">
            <BrandDot side="you" /> You
          </th>
          <th scope="col" className="pb-2 font-normal">
            <BrandDot side="rival" /> {name}
          </th>
        </tr>
      </thead>
      <tbody>
        {row.checks.map(check => (
          <tr key={check.label} className="border-t border-[var(--cat-border)] align-top">
            <th scope="row" className="py-2.5 pr-3 text-left font-medium">
              {check.label}
            </th>
            <td className="py-2.5 pr-3 break-words">{check.you}</td>
            <td className="py-2.5 break-words">{check.rival}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function PagesRead({ side, title }: { side: AuditSide; title: string }): JSX.Element {
  return (
    <section>
      <h3 className="text-[13px] font-semibold text-[var(--cat-ink)]">{title}</h3>
      <ul className="mt-1 text-[12.5px]">
        {side.pages.map(page => (
          <li key={page.url} className="border-t border-[var(--cat-border)] py-2 first:border-t-0">
            <a
              href={page.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-medium break-all text-[#2f6bd8] hover:underline dark:text-[#8ab4ff]"
            >
              {shortUrl(page.url)}
            </a>
            <p className="text-[var(--cat-ink-3)]">
              {page.loads
                ? page.issues.join(', ') || 'No page issues found'
                : 'Could not be opened'}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Every check behind one pillar, and the pages they were read from. */
export function AuditSheet({ row, data, name, onClose }: AuditSheetProps): JSX.Element {
  return (
    <SideSheet
      size="regular"
      label={row.label}
      onClose={onClose}
      header={<h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">{row.label}</h2>}
    >
      <div className="space-y-6 p-5">
        <ChecksTable row={row} name={name} />
        {/* A site we couldn't read is compared on outside facts only: no pages are behind those. */}
        {data.rival?.unread === '' && (
          <>
            <PagesRead side={data.rival} title={`${name} pages we read`} />
            {data.you?.unread === '' && <PagesRead side={data.you} title="Your pages we read" />}
          </>
        )}
      </div>
    </SideSheet>
  )
}
