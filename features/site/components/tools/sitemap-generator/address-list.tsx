import type { ReactNode } from 'react'

import { ChevronDown } from '@/features/site/components/icons'

interface AddressListProps {
  title: string
  note: ReactNode
  urls: string[]
}

/** A closed row that opens to a list of page addresses. */
export function AddressList({ title, note, urls }: AddressListProps): React.JSX.Element {
  return (
    <details className="group px-4 py-3">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="text-foreground block text-sm font-semibold">
            {title}{' '}
            <span className="text-muted-foreground font-medium tabular-nums">{urls.length}</span>
          </span>
          <span className="text-muted-foreground mt-0.5 block text-[13px] leading-relaxed">
            {note}
          </span>
        </span>
        <ChevronDown
          className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <ul className="mt-3 max-h-60 space-y-1.5 overflow-y-auto">
        {urls.map(url => (
          <li key={url} className="text-muted-foreground font-mono text-xs break-all">
            {url}
          </li>
        ))}
      </ul>
    </details>
  )
}
