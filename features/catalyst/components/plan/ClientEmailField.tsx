'use client'

import { isClientEmail } from '@/features/catalyst/plan/client-email'
import { Mail } from '@/lib/icons'

interface ClientEmailFieldProps {
  value: string
  onChange: (email: string) => void
}

/** Who is emailed when a deliverable is shared (the brand's Slack channel is told too). */
export function ClientEmailField({ value, onChange }: ClientEmailFieldProps): JSX.Element {
  const invalid = value.trim() !== '' && !isClientEmail(value)
  return (
    <label
      className={`flex h-[34px] items-center gap-1.5 rounded-lg border bg-[var(--cat-card)] px-2.5 text-[13px] text-[var(--cat-ink)] ${
        invalid ? 'border-[#e04a3d]' : 'border-[var(--cat-control-border)]'
      }`}
      title="We email the client at this address when you share a deliverable. If Slack is connected, the channel is told too."
    >
      <Mail size={14} strokeWidth={2} className="shrink-0 text-[var(--cat-ink-3)]" />
      <span className="sr-only">Client email</span>
      <input
        type="email"
        value={value}
        placeholder="Client email"
        aria-invalid={invalid}
        onChange={e => onChange(e.target.value)}
        className="w-[170px] bg-transparent outline-none placeholder:text-[var(--cat-ink-3)]"
      />
    </label>
  )
}
