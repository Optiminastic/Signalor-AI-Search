'use client'

import { useState, type FormEvent } from 'react'

import { NEG } from '@/features/catalyst/constants'
import { compareDomainError, useCompareDomains } from '@/hooks/useBacklinkExplorer'
import type { ExplorerDomain } from '@/lib/api/backlinkExplorer'
import { X } from '@/lib/icons'

import { seriesColor } from './compare-format'

/** Competitors compared at once, besides your own site (the server's cap). */
export const MAX_PICKED = 4

const SLOT = 'flex h-[34px] min-w-0 items-center gap-2 rounded-md border px-2.5 text-[13px]'

function Dot({ color }: { color: string }): JSX.Element {
  return <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
}

function BrandSlot({ domain }: { domain: string }): JSX.Element {
  return (
    <div className={`${SLOT} border-[var(--cat-border)] bg-[var(--cat-hover)]`}>
      <span className="rounded-sm bg-[var(--cat-card)] px-1.5 text-[11px] font-semibold text-[var(--cat-ink-2)]">
        You
      </span>
      <span className="truncate font-medium text-[var(--cat-ink)]">{domain}</span>
    </div>
  )
}

function PickedSlot({
  domain,
  index,
  onRemove,
}: {
  domain: string
  index: number
  onRemove: () => void
}): JSX.Element {
  return (
    <div className={`${SLOT} border-[var(--cat-border)]`}>
      <Dot color={seriesColor(index)} />
      <span className="flex-1 truncate text-[var(--cat-ink)]">{domain}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Stop comparing ${domain}`}
        className="text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]"
      >
        <X size={14} />
      </button>
    </div>
  )
}

interface EmptySlotProps {
  listId: string
  busy: boolean
  onSubmit: (value: string) => void
}

function EmptySlot({ listId, busy, onSubmit }: EmptySlotProps): JSX.Element {
  const [value, setValue] = useState('')
  const submit = (e: FormEvent): void => {
    e.preventDefault()
    if (!value.trim()) return
    onSubmit(value.trim())
    setValue('')
  }
  return (
    <form
      onSubmit={submit}
      className={`${SLOT} border-[var(--cat-border)] focus-within:border-[var(--cat-ink-3)]`}
    >
      <Dot color="var(--cat-track)" />
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        list={listId}
        disabled={busy}
        placeholder="Add competitor"
        aria-label="Add competitor domain"
        className="min-w-0 flex-1 bg-transparent text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)]"
      />
    </form>
  )
}

interface CompareBarProps {
  slug: string | undefined
  domains: ExplorerDomain[]
  /** Competitors being compared, in chart-colour order (index 1 onwards). */
  picked: string[]
  onPick: (domains: string[]) => void
}

/** Semrush-style row of slots: you first, then up to four competitors you choose or type. */
export function CompareBar({ slug, domains, picked, onPick }: CompareBarProps): JSX.Element {
  const { add, remove } = useCompareDomains(slug)
  const brand = domains.find(d => d.is_brand)
  const known = domains.filter(d => !d.is_brand && !picked.includes(d.domain))
  const choose = (value: string): void => {
    const match = domains.find(d => d.domain === value.toLowerCase())
    if (match) return onPick([...picked, match.domain])
    add.mutate(value, { onSuccess: domain => onPick([...picked, domain]) })
  }
  const unpick = (domain: string): void => {
    onPick(picked.filter(d => d !== domain))
    if (domains.find(d => d.domain === domain)?.source === 'added') remove.mutate(domain)
  }
  const empty = Math.max(MAX_PICKED - picked.length, 0)
  return (
    <div className="px-4 pt-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {brand && <BrandSlot domain={brand.domain} />}
        {picked.map((d, i) => (
          <PickedSlot key={d} domain={d} index={i + 1} onRemove={() => unpick(d)} />
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <EmptySlot key={i} listId="compare-known" busy={add.isPending} onSubmit={choose} />
        ))}
      </div>
      <datalist id="compare-known">
        {known.map(d => (
          <option key={d.domain} value={d.domain} />
        ))}
      </datalist>
      {add.isError && (
        <p role="alert" className="mt-2 text-[12px]" style={{ color: NEG }}>
          {compareDomainError(add.error)}
        </p>
      )}
    </div>
  )
}
