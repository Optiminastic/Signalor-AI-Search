'use client'

import { useState, type FormEvent } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import { NEG } from '@/features/catalyst/constants'
import { compareDomainError, useCompareDomains } from '@/hooks/useBacklinkExplorer'
import type { ExplorerDomain } from '@/lib/api/backlinkExplorer'
import { Check, Plus, X } from '@/lib/icons'

/** Competitors shown at once, besides your own site (the server's cap). */
export const MAX_PICKED = 4

interface CompetitorPickerProps {
  slug: string | undefined
  domains: ExplorerDomain[]
  /** The competitors being compared right now. */
  picked: string[]
  onPick: (domains: string[]) => void
}

interface ChipProps {
  domain: ExplorerDomain
  on: boolean
  full: boolean
  onToggle: () => void
  onRemove?: () => void
}

function Chip({ domain, on, full, onToggle, onRemove }: ChipProps): JSX.Element {
  const ring = on
    ? 'border-[var(--cat-ink)] bg-[var(--cat-hover)] text-[var(--cat-ink)]'
    : 'border-[var(--cat-border)] text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]'
  return (
    <span className={`inline-flex h-[30px] items-center rounded-md border text-[12.5px] ${ring}`}>
      <button
        type="button"
        onClick={onToggle}
        disabled={!on && full}
        aria-pressed={on}
        title={!on && full ? `Compare up to ${MAX_PICKED} at once` : undefined}
        className="flex h-full items-center gap-1.5 px-2.5 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {on ? (
          <Check size={13} strokeWidth={2.4} />
        ) : (
          <SiteFavicon domain={domain.domain} size={14} />
        )}
        {domain.domain}
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${domain.domain}`}
          className="flex h-full items-center border-l border-[var(--cat-border)] px-1.5 text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
        >
          <X size={13} />
        </button>
      )}
    </span>
  )
}

interface AddFormProps {
  slug: string | undefined
  onAdded: (domain: string) => void
}

function AddForm({ slug, onAdded }: AddFormProps): JSX.Element {
  const { add } = useCompareDomains(slug)
  const [value, setValue] = useState('')
  const submit = (e: FormEvent): void => {
    e.preventDefault()
    if (!value.trim()) return
    add.mutate(value.trim(), {
      onSuccess: domain => {
        setValue('')
        onAdded(domain)
      },
    })
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-1">
      <div className="flex gap-2">
        <input
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="competitor.com"
          aria-label="Competitor domain"
          className="h-[34px] w-56 rounded-md border border-[var(--cat-border)] bg-transparent px-3 text-[13px] text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]"
        />
        <PrimaryButton type="submit" icon={Plus} disabled={add.isPending || !value.trim()}>
          {add.isPending ? 'Adding…' : 'Add competitor'}
        </PrimaryButton>
      </div>
      {add.isError && (
        <p role="alert" className="text-[12px]" style={{ color: NEG }}>
          {compareDomainError(add.error)}
        </p>
      )}
    </form>
  )
}

function PickerHead({ count }: { count: number }): JSX.Element {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-[14px] font-semibold text-[var(--cat-ink)]">Compare with</h2>
      <span className="text-[12px] text-[var(--cat-ink-3)]">
        {count} of {MAX_PICKED} selected
      </span>
    </div>
  )
}

/** Pick which competitors to compare against, and add your own. */
export function CompetitorPicker({
  slug,
  domains,
  picked,
  onPick,
}: CompetitorPickerProps): JSX.Element {
  const { remove } = useCompareDomains(slug)
  const others = domains.filter(d => !d.is_brand)
  const full = picked.length >= MAX_PICKED
  const toggle = (domain: string): void =>
    onPick(picked.includes(domain) ? picked.filter(d => d !== domain) : [...picked, domain])
  const drop = (domain: string): void => {
    onPick(picked.filter(d => d !== domain))
    remove.mutate(domain)
  }
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[var(--cat-border)] p-4">
      <PickerHead count={picked.length} />
      {others.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {others.map(d => (
            <Chip
              key={d.domain}
              domain={d}
              on={picked.includes(d.domain)}
              full={full}
              onToggle={() => toggle(d.domain)}
              onRemove={d.source === 'added' ? () => drop(d.domain) : undefined}
            />
          ))}
        </div>
      )}
      <AddForm slug={slug} onAdded={d => !full && onPick([...picked, d])} />
    </div>
  )
}
