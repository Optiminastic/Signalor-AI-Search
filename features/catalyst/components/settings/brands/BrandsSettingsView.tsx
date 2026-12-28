'use client'

import { Draw } from '@/features/catalyst/components/Draw'
import { BrandsSkeleton } from '@/features/catalyst/components/skeletons/BrandsSkeleton'
import { useAccountBrands } from '@/hooks/useAccountSettings'
import { useBrandCapacity, type BrandCapacity } from '@/hooks/useBrandCapacity'
import { useNewBrand } from '@/hooks/useNewBrand'
import type { AccountBrand } from '@/lib/api/account-settings'
import { Plus } from '@/lib/icons'

import { SettingsHead } from '../SettingsHead'
import { countOf } from '../shared/settings-dates'
import { SOLID_BUTTON } from '../shared/settings-styles'
import { SettingsState } from '../shared/SettingsState'

import { BrandSummaryCard } from './BrandSummaryCard'

/** "3 of 5 brands used", or a plain count without a limit. */
function capacityWords(brands: AccountBrand[], capacity: BrandCapacity | undefined): string {
  if (!capacity || capacity.max <= 0) return countOf(brands.length, 'brand')
  return `${brands.length} of ${countOf(capacity.max, 'brand')} used`
}

function AddBrandButton(): JSX.Element {
  const { start, blockedReason } = useNewBrand()
  return (
    <button
      type="button"
      className={SOLID_BUTTON}
      onClick={start}
      disabled={Boolean(blockedReason)}
      title={blockedReason}
    >
      <Plus size={14} />
      Add brand
    </button>
  )
}

/** Settings > Brands. */
export function BrandsSettingsView(): JSX.Element {
  const { data: brands, isError } = useAccountBrands()
  const { data: capacity } = useBrandCapacity()
  const used = brands ? `. ${capacityWords(brands, capacity)}` : ''
  return (
    <div className="@container space-y-3.5">
      <SettingsHead
        title="Brands"
        description={`Every brand you track, and its setup${used}`}
        action={<AddBrandButton />}
      />
      <SettingsState
        what="brands"
        skeleton={<BrandsSkeleton />}
        isError={isError}
        ready={Boolean(brands)}
      >
        {brands?.length === 0 && (
          <p className="rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5 text-[13px] text-[var(--cat-ink-3)]">
            No brands yet. Add one and its first analysis starts right after setup.
          </p>
        )}
        <Draw
          name="brands"
          className="grid grid-cols-[minmax(0,1fr)] gap-3.5 @xl:grid-cols-2 @4xl:grid-cols-3"
        >
          {brands?.map(b => (
            <BrandSummaryCard key={b.id} brand={b} />
          ))}
        </Draw>
      </SettingsState>
    </div>
  )
}
