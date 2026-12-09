import { CircleAlert, CircleCheck, CircleDashed, CircleHelp, CircleX } from 'lucide-react'
import type { ReactNode } from 'react'

import type { HealthStatus } from '@/features/admin/lib/types'

const STYLE: Record<
  HealthStatus | 'unconfigured',
  { label: string; cls: string; Icon: typeof CircleCheck }
> = {
  ok: { label: 'Healthy', cls: 'bg-success-soft text-success', Icon: CircleCheck },
  warn: { label: 'Needs attention', cls: 'bg-warning-soft text-warning', Icon: CircleAlert },
  down: { label: 'Down', cls: 'bg-danger-soft text-danger', Icon: CircleX },
  unknown: { label: 'Unknown', cls: 'bg-track text-ink-2', Icon: CircleHelp },
  unconfigured: { label: 'Not set up', cls: 'bg-track text-ink-3', Icon: CircleDashed },
}

/** Status with an icon and a word, so it never relies on colour alone. */
export function HealthPill({
  status,
  label,
}: {
  status: HealthStatus | 'unconfigured'
  label?: string
}): ReactNode {
  const s = STYLE[status] ?? STYLE.unknown
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${s.cls}`}
    >
      <s.Icon size={13} strokeWidth={2} aria-hidden="true" />
      {label ?? s.label}
    </span>
  )
}
