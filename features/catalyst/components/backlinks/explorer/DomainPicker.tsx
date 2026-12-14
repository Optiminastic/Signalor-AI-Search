'use client'

import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'
import type { ExplorerDomain } from '@/lib/api/backlinkExplorer'

interface DomainPickerProps {
  domains: ExplorerDomain[]
  value: string
  onChange: (domain: string) => void
}

/** Your site or one of your tracked competitors. */
export function DomainPicker({ domains, value, onChange }: DomainPickerProps): JSX.Element | null {
  if (domains.length === 0) return null
  const options = domains.map(d => ({
    value: d.domain,
    label: d.is_brand ? `${d.domain} (you)` : d.domain,
  }))
  return (
    <ToolbarSelect
      label="Domain"
      value={value || domains[0].domain}
      options={options}
      onChange={onChange}
    />
  )
}
