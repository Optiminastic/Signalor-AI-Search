'use client'

import { useDeferredValue, useState } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { SEARCH_FIELD } from '@/features/catalyst/components/control-styles'
import { usePlatformBrands, useViewAsActions } from '@/hooks/usePlatformViewer'
import type { Paging } from '@/lib/api/paging'
import type { PlatformBrand } from '@/lib/api/platform'
import { Search } from '@/lib/icons'

import { CustomerRow } from './CustomerRow'
import { ListPager } from './ListPager'

const HEAD = 'px-4 py-2.5 text-left font-medium'

function Note({ children }: { children: string }): JSX.Element {
  return <p className="px-4 py-8 text-center text-[13px] text-[var(--cat-ink-3)]">{children}</p>
}

function CustomerTable({
  brands,
  onOpen,
}: {
  brands: PlatformBrand[]
  onOpen: (b: PlatformBrand) => void
}): JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-[var(--cat-border)] text-[12px] text-[var(--cat-ink-3)]">
            <th scope="col" className={HEAD}>
              Brand
            </th>
            <th scope="col" className={HEAD}>
              Website
            </th>
            <th scope="col" className={HEAD}>
              Owner
            </th>
            <th scope="col" className={HEAD}>
              Added
            </th>
            <th scope="col" className="px-4 py-2.5" />
          </tr>
        </thead>
        <tbody>
          {brands.map(b => (
            <CustomerRow key={b.id} brand={b} onOpen={onOpen} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
}

function SearchBox({ value, onChange }: SearchBoxProps): JSX.Element {
  return (
    <label className="relative block max-w-[420px]">
      <span className="sr-only">Search brands, websites or owners</span>
      <Search
        size={15}
        aria-hidden
        className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--cat-ink-3)]"
      />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Search brand, website or owner email"
        className={SEARCH_FIELD}
      />
    </label>
  )
}

interface ResultsProps {
  result: ReturnType<typeof usePlatformBrands>
  onOpen: (brand: PlatformBrand) => void
  paging: Paging
  onPaging: (paging: Paging) => void
}

/** Loading, error, empty or the table: exactly one of them. */
function Results({ result, onOpen, paging, onPaging }: ResultsProps): JSX.Element {
  const { data, isLoading, isError, errorMessage } = result
  if (isLoading) return <Note>Loading customers…</Note>
  if (isError || !data) {
    return (
      <Note>{`Couldn't load customers${errorMessage ? `: ${errorMessage}` : ''}. Try again.`}</Note>
    )
  }
  if (data.brands.length === 0) return <Note>No brands match.</Note>
  return (
    <>
      <CustomerTable brands={data.brands} onOpen={onOpen} />
      <ListPager
        label="Customer pages"
        page={paging.page}
        pageSize={paging.pageSize}
        total={data.total ?? data.brands.length}
        onChange={(page, pageSize) => onPaging({ page, pageSize })}
      />
    </>
  )
}

/** Signalor staff only: every customer's brand, each opened read-only. */
export function CustomersView(): JSX.Element {
  const [query, setQuery] = useState('')
  const [paging, setPaging] = useState<Paging>({ page: 1, pageSize: 25 })
  const result = usePlatformBrands(useDeferredValue(query), paging)
  // A new search starts again from the first page.
  const search = (value: string): void => {
    setQuery(value)
    setPaging(p => ({ ...p, page: 1 }))
  }
  const { open } = useViewAsActions()
  const onOpen = (b: PlatformBrand): void => open(b.owner_email, b.slug || String(b.id))

  if (result.data && !result.data.viewer) {
    return <Note>This page is only for Signalor staff accounts.</Note>
  }
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-[22px] font-semibold text-[var(--cat-ink)]">All customers</h1>
        <p className="mt-1 text-[13px] text-[var(--cat-ink-3)]">
          Every customer&apos;s brands. Opening one shows their dashboard exactly as they see it,
          read-only.
        </p>
      </div>
      <SearchBox value={query} onChange={search} />
      <Card className="!p-0">
        <Results result={result} onOpen={onOpen} paging={paging} onPaging={setPaging} />
      </Card>
    </div>
  )
}
