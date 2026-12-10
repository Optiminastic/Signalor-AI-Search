import type { ReactNode } from 'react'

import { websiteHref } from '@/features/admin/lib/leads'

/** A lead's website: an external link when it is a valid http(s) address, else plain text. */
export function LeadWebsite({ url }: { url: string }): ReactNode {
  const href = websiteHref(url)
  if (!url) return <span className="text-ink-3">–</span>
  if (!href) return <span className="text-ink-3 truncate text-[12px]">{url}</span>
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="text-ink-3 block truncate text-[12px] hover:underline"
    >
      {url}
    </a>
  )
}
