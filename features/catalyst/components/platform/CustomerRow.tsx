'use client'

import type { PlatformBrand } from '@/lib/api/platform'
import { Eye } from '@/lib/icons'

interface CustomerRowProps {
  brand: PlatformBrand
  onOpen: (brand: PlatformBrand) => void
}

function added(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** One customer brand: name, website, owner, date added, and Open. */
export function CustomerRow({ brand, onOpen }: CustomerRowProps): JSX.Element {
  return (
    <tr className="border-b border-[var(--cat-border)] last:border-0">
      <td className="px-4 py-2.5 font-medium text-[var(--cat-ink)]">{brand.name}</td>
      <td className="max-w-[260px] truncate px-4 py-2.5 text-[var(--cat-ink-2)]">
        {brand.url.replace(/^https?:\/\//, '')}
      </td>
      <td className="px-4 py-2.5 text-[var(--cat-ink-2)]">{brand.owner_email}</td>
      <td className="px-4 py-2.5 text-[var(--cat-ink-3)] tabular-nums">
        {added(brand.created_at)}
      </td>
      <td className="px-4 py-2.5 text-right">
        <button
          type="button"
          onClick={() => onOpen(brand)}
          className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md border border-[var(--cat-control-border)] px-2.5 text-[12.5px] font-medium text-[var(--cat-ink)] transition-colors hover:border-[#e04a3d]/40 hover:bg-[#e04a3d]/[0.06] hover:text-[#e04a3d]"
        >
          <Eye size={14} aria-hidden />
          Open
        </button>
      </td>
    </tr>
  )
}
