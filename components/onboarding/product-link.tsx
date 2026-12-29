'use client'

import { useState } from 'react'

import { ONBOARDING_INPUT_CLASS } from '@/components/onboarding/input-class'
import { ExternalLink, Pencil, Plus } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { productHref, shortUrl } from './product-rows'

const BOX_CLASS =
  'shadow-input flex h-8 min-w-0 flex-1 items-center rounded-md border border-neutral-200 bg-white text-xs'

interface ProductLinkProps {
  /** What the link belongs to, for screen readers. */
  product: string
  url: string
  disabled: boolean
  onChange: (url: string) => void
}

/** A product's page: a link that opens it, "Add link" when there is none, a text box while editing. */
export function ProductLink({ product, url, disabled, onChange }: ProductLinkProps): JSX.Element {
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <input
        value={url}
        disabled={disabled}
        // Opened by the owner's own click, so the cursor belongs here.
        autoFocus
        inputMode="url"
        placeholder="yoursite.com/product"
        aria-label={`Link for ${product}`}
        onChange={e => onChange(e.target.value.replace(/\s/g, ''))}
        onBlur={() => setEditing(false)}
        onKeyDown={e => e.key === 'Enter' && setEditing(false)}
        className={cn(ONBOARDING_INPUT_CLASS, 'h-8 min-w-0 flex-1 px-2.5 text-xs')}
      />
    )
  }
  if (!url.trim()) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setEditing(true)}
        aria-label={`Add link for ${product}`}
        className={cn(
          BOX_CLASS,
          'gap-1.5 px-2.5 font-medium text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-60',
        )}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden />
        Add link
      </button>
    )
  }
  return (
    <span className={cn(BOX_CLASS, 'pl-2.5')}>
      <a
        href={productHref(url)}
        target="_blank"
        rel="noopener noreferrer"
        title={productHref(url)}
        className="flex min-w-0 flex-1 items-center gap-1.5 text-[#1d5fd1] hover:underline"
      >
        <span className="truncate">{shortUrl(url)}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setEditing(true)}
        aria-label={`Edit link for ${product}`}
        className="flex h-full w-8 shrink-0 items-center justify-center text-neutral-400 transition hover:text-neutral-700 disabled:opacity-50"
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden />
      </button>
    </span>
  )
}
