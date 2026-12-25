import { SEARCH_FIELD } from '@/features/catalyst/components/control-styles'
import { Search } from '@/lib/icons'

interface CitedUrlsSearchProps {
  value: string
  onChange: (value: string) => void
}

/** Finds cited pages by site, page title or address. */
export function CitedUrlsSearch({ value, onChange }: CitedUrlsSearchProps): JSX.Element {
  return (
    <div className="relative w-full sm:max-w-[280px]">
      <Search
        size={15}
        className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--cat-ink-3)]"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Search domain or page"
        aria-label="Search cited pages by domain, title or address"
        className={SEARCH_FIELD}
      />
    </div>
  )
}
