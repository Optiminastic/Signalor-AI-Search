'use client'

import { useState } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { ReplyVariant } from '@/lib/api/agent-mode-community-replies'
import { Pencil } from '@/lib/icons'

export interface ReplyRequest {
  variant: ReplyVariant
  angle: string
}

interface ReplyAskProps {
  brand: string
  busy: boolean
  error: string | null
  /** The plan's monthly draft allowance, when it has one. */
  note?: string | null
  onAsk: (request: ReplyRequest) => void
}

const MAX_ANGLE = 300

const VARIANTS: { key: ReplyVariant; label: (brand: string) => string; hint: string }[] = [
  { key: 'help', label: () => 'Help only', hint: 'Expert advice that does not mention you.' },
  {
    key: 'recommend',
    label: brand => `Mention ${brand || 'my brand'}`,
    hint: 'Advice first, then mentions you once, with a disclosure line.',
  },
]

function VariantPicker({
  brand,
  value,
  onChange,
}: {
  brand: string
  value: ReplyVariant
  onChange: (v: ReplyVariant) => void
}): JSX.Element {
  return (
    <div role="radiogroup" aria-label="Kind of reply" className="flex gap-1">
      {VARIANTS.map(v => (
        <button
          key={v.key}
          type="button"
          role="radio"
          aria-checked={value === v.key}
          onClick={() => onChange(v.key)}
          className={`rounded-md px-2 py-1 text-[12px] font-medium transition-colors ${value === v.key ? 'bg-[var(--cat-hover)] text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'}`}
        >
          {v.label(brand)}
        </button>
      ))}
    </div>
  )
}

/** Pick the kind of reply, optionally add your own point, then ask for a suggestion. */
export function ReplyAsk({ brand, busy, error, note, onAsk }: ReplyAskProps): JSX.Element {
  const [variant, setVariant] = useState<ReplyVariant>('help')
  const [angle, setAngle] = useState('')
  const hint = VARIANTS.find(v => v.key === variant)?.hint ?? ''
  return (
    <div className="flex flex-col gap-1.5">
      <input
        value={angle}
        maxLength={MAX_ANGLE}
        onChange={e => setAngle(e.target.value)}
        aria-label="Your angle (optional)"
        placeholder="Your angle (optional): a real detail, e.g. “we printed 40 tees for a college fest last month”"
        className="w-full rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] px-2 py-1.5 text-[12.5px] text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)] focus:ring-1 focus:ring-[var(--cat-ink-3)]"
      />
      <div className="flex flex-wrap items-center gap-2">
        <VariantPicker brand={brand} value={variant} onChange={setVariant} />
        <PrimaryButton icon={Pencil} onClick={() => onAsk({ variant, angle })} disabled={busy}>
          {busy ? 'Writing…' : 'Suggest a reply'}
        </PrimaryButton>
      </div>
      <p className="text-[11.5px] text-[var(--cat-ink-3)]">{error ?? hint}</p>
      {note && !error && (
        <p className="text-[11.5px] font-medium text-[var(--cat-ink-2)]">{note}</p>
      )}
    </div>
  )
}
