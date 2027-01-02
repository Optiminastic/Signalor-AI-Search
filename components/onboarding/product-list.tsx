'use client'

import { useEffect, useState } from 'react'

import { ONBOARDING_INPUT_CLASS } from '@/components/onboarding/input-class'
import { Package, Plus, X } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { ProductLink } from './product-link'
import {
  canAddProduct,
  parseProductRows,
  serializeProductRows,
  type ProductRow,
} from './product-rows'

const NO_ROW_FOCUSED = -1

interface ProductRowEditorProps {
  index: number
  row: ProductRow
  disabled: boolean
  autoFocus: boolean
  onEdit: (patch: Partial<ProductRow>) => void
  onRemove: () => void
}

function ProductRowEditor({
  index,
  row,
  disabled,
  autoFocus,
  onEdit,
  onRemove,
}: ProductRowEditorProps): JSX.Element {
  const label = row.name.trim() || `product ${index + 1}`
  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1.5 @min-[480px]:flex-nowrap">
      <input
        value={row.name}
        disabled={disabled}
        placeholder="Name"
        title={row.name}
        aria-label={`Product or service ${index + 1} name`}
        // Focus only a row the owner just added, never on first render.
        autoFocus={autoFocus}
        onChange={e => onEdit({ name: e.target.value })}
        className={cn(
          ONBOARDING_INPUT_CLASS,
          'h-8 w-auto min-w-0 flex-1 truncate px-2.5 text-xs @min-[480px]:max-w-[190px]',
        )}
      />
      {/* Under the name on a phone, so the link has room; beside it otherwise. */}
      <div className="order-last flex min-w-0 basis-full @min-[480px]:order-none @min-[480px]:flex-[1.8] @min-[480px]:basis-0">
        <ProductLink
          product={label}
          url={row.url}
          disabled={disabled}
          onChange={url => onEdit({ url })}
        />
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="flex size-7 shrink-0 items-center justify-center rounded-md text-neutral-400 transition hover:bg-neutral-200/60 hover:text-neutral-700 disabled:opacity-50"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </li>
  )
}

interface ProductListProps {
  /** One line per product, see `product-rows.ts`. */
  value: string
  onChange: (value: string) => void
  disabled: boolean
  /** The most the plan allows, null for no limit. */
  max: number | null
}

/** Products and services as rows, each with its own page on the brand's website. */
export function ProductList({ value, onChange, disabled, max }: ProductListProps): JSX.Element {
  const [rows, setRows] = useState<ProductRow[]>(() => parseProductRows(value))
  const [focusIndex, setFocusIndex] = useState(NO_ROW_FOCUSED)

  // The draft arrives after the form first renders; edits made here already match `value`.
  useEffect(() => {
    setRows(current =>
      serializeProductRows(current) === value ? current : parseProductRows(value),
    )
  }, [value])

  const commit = (next: ProductRow[]): void => {
    setRows(next)
    onChange(serializeProductRows(next))
  }
  const edit = (index: number, patch: Partial<ProductRow>): void =>
    commit(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  const add = (): void => {
    setFocusIndex(rows.length)
    commit([...rows, { name: '', url: '' }])
  }

  return (
    <section
      aria-labelledby="profile-products"
      className="@container rounded-xl border border-neutral-200 bg-neutral-50/70 p-3"
    >
      <div className="mb-2.5 flex items-center gap-2">
        <Package className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
        <h2 id="profile-products" className="text-foreground text-xs font-medium">
          Products and services
        </h2>
        <span className="hidden text-[11px] text-neutral-500 @min-[480px]:inline">
          Each one with its page on your website
        </span>
        <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">{rows.length}</span>
      </div>
      {rows.length === 0 && (
        <p className="rounded-md border border-dashed border-neutral-200 px-3 py-4 text-center text-xs text-neutral-500">
          No products found. Add what you sell, with a link to each page.
        </p>
      )}
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-3 @min-[480px]:gap-y-2 @min-[900px]:grid-cols-[repeat(2,minmax(0,1fr))]">
        {rows.map((row, index) => (
          <ProductRowEditor
            key={index}
            index={index}
            row={row}
            disabled={disabled}
            autoFocus={index === focusIndex}
            onEdit={patch => edit(index, patch)}
            onRemove={() => commit(rows.filter((_, i) => i !== index))}
          />
        ))}
      </ul>
      {canAddProduct(rows.length, max) && (
        <button
          type="button"
          disabled={disabled}
          onClick={add}
          className="mt-2.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-neutral-300 text-xs font-medium text-neutral-500 transition hover:border-neutral-400 hover:bg-white hover:text-neutral-700 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add product or service
        </button>
      )}
    </section>
  )
}
