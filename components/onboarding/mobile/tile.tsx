import { X } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { BrandLogo } from '../brand-logo'
import { shortUrl } from '../product-rows'

import type { TileRow } from './tile-draft'

interface TileProps {
  row: TileRow
  /** Products have no logo of their own. */
  withLogo: boolean
  onOpen: () => void
  onRemove: () => void
}

/** One competitor or product. Tapping it opens it; the cross removes it. */
export function Tile({ row, withLogo, onOpen, onRemove }: TileProps): JSX.Element {
  return (
    <li className="relative">
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          'shadow-input flex size-full flex-col justify-center rounded-[20px] border border-neutral-200 bg-white active:bg-neutral-50',
          withLogo
            ? 'min-h-[148px] items-center px-3 py-4 text-center'
            : 'min-h-[108px] p-4 pr-9 text-left',
        )}
      >
        {withLogo && (
          <span className="mb-2.5">
            <BrandLogo site={row.url} name={row.name} size="lg" />
          </span>
        )}
        <span className="text-foreground line-clamp-2 max-w-full text-[15.5px] leading-tight font-semibold break-words">
          {row.name.trim() || shortUrl(row.url)}
        </span>
        {row.url.trim() ? (
          <span className="mt-1 max-w-full truncate text-[13px] text-neutral-600">
            {shortUrl(row.url)}
          </span>
        ) : (
          <span className="text-primary-ink mt-1 text-[13px]">
            {withLogo ? 'Add website' : 'Add link'}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${row.name}`}
        className="absolute top-0 right-0 grid size-10 place-items-center text-neutral-500"
      >
        <X className="size-3.5" />
      </button>
    </li>
  )
}
