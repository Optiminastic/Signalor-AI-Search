'use client'

import { useState, type ReactNode } from 'react'

import { PhoneHiddenRows } from '@/features/catalyst/components/phone/PhoneHiddenRows'

const PAGE = 25

interface PhoneRowsProps<T> {
  rows: T[]
  /** How many rows the server hid because the account has no plan. */
  hidden?: number
  /** What the button unlocks: "Unlock Responses". */
  label: string
  children: (row: T, index: number) => ReactNode
}

/** A long list on a phone: 25 rows at a time, then a way to unlock what the server hid. */
export function PhoneRows<T>(props: PhoneRowsProps<T>): JSX.Element {
  const { rows, hidden = 0, label, children } = props
  const [count, setCount] = useState(PAGE)
  return (
    <>
      <ul>
        {rows.slice(0, count).map((row, i) => (
          <li key={i} className="border-b border-[var(--cat-border)] py-3.5 last:border-0">
            {children(row, i)}
          </li>
        ))}
      </ul>
      {hidden > 0 && <PhoneHiddenRows label={label} />}
      {rows.length > count && (
        <button
          type="button"
          onClick={() => setCount(n => n + PAGE)}
          className="text-primary-ink h-12 w-full border-t border-[var(--cat-border)] text-[15px] font-semibold"
        >
          Show more
        </button>
      )}
    </>
  )
}
