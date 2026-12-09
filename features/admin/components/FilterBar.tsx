'use client'

import { Search } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition, type ReactNode } from 'react'

export type FilterSelect = {
  name: string
  label: string
  options: { value: string; label: string }[]
}

const control = 'field w-auto'

/** Filters live in the URL so every view is linkable and the server does the work. */
export function FilterBar({
  selects,
  placeholder,
}: {
  selects: FilterSelect[]
  placeholder: string
}): ReactNode {
  const router = useRouter()
  const path = usePathname()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()

  function update(name: string, value: string): void {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(name, value)
    else next.delete(name)
    next.delete('page')
    startTransition(() => router.push(`${path}?${next.toString()}`))
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${pending ? 'opacity-70' : ''}`}>
      <form
        role="search"
        className="relative"
        onSubmit={e => {
          e.preventDefault()
          update('q', String(new FormData(e.currentTarget).get('q') ?? '').trim())
        }}
      >
        <Search
          size={15}
          strokeWidth={1.7}
          className="text-ink-3 pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
        />
        <input
          name="q"
          defaultValue={params.get('q') ?? ''}
          placeholder={placeholder}
          aria-label={placeholder}
          className={`${control} w-[260px] max-w-full rounded-full pl-9`}
        />
      </form>
      {selects.map(s => (
        <select
          key={s.name}
          aria-label={s.label}
          value={params.get(s.name) ?? ''}
          onChange={e => update(s.name, e.target.value)}
          className={control}
        >
          <option value="">{s.label}</option>
          {s.options.map(o => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ))}
    </div>
  )
}
