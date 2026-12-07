import { Download } from 'lucide-react'
import type { ReactNode } from 'react'

import { BASE_PATH } from '@/lib/basePath'

/** Plain link to the server-side CSV route; carries the page's current filters. */
export function ExportLink({ dataset, params, label = 'Export CSV' }: { dataset: string; params?: Record<string, string | number | undefined>; label?: string }): ReactNode {
  const query = new URLSearchParams()
  for (const [k, v] of Object.entries(params ?? {})) if (v !== undefined && v !== '' && k !== 'page') query.set(k, String(v))
  const qs = query.toString()
  return (
    <a
      href={`${BASE_PATH}/export/${dataset}${qs ? `?${qs}` : ''}`}
      download
      className="btn"
    >
      <Download size={14} strokeWidth={1.75} aria-hidden="true" />
      {label}
    </a>
  )
}
