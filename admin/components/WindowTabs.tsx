import Link from 'next/link'
import type { ReactNode } from 'react'

/** Segmented range switcher. Plain links, so every range is a shareable URL. */
export function WindowTabs({
  basePath,
  param,
  options,
  current,
  label,
}: {
  basePath: string
  param: string
  options: Array<{ value: number | string; label: string }>
  current: number | string
  label: string
}): ReactNode {
  return (
    <nav aria-label={label} className="seg">
      {options.map((o) => {
        const active = o.value === current
        return (
          <Link
            key={o.value}
            href={`${basePath}?${param}=${o.value}`}
            aria-current={active ? 'page' : undefined}
            className="seg-item"
          >
            {o.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function pickWindow(raw: string | undefined, allowed: number[], fallback: number): number {
  const n = Number(raw)
  return allowed.includes(n) ? n : fallback
}
