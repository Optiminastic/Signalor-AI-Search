import Link from 'next/link'
import type { ReactNode } from 'react'

export function Card({
  children,
  className = '',
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}): ReactNode {
  return (
    <section id={id} className={`well bg-card scroll-mt-4 rounded-[24px] p-6 ${className}`}>
      {children}
    </section>
  )
}

export function CardHead({ title, action }: { title: string; action?: ReactNode }): ReactNode {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="font-display text-ink text-[17px] font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      {action ? <div className="text-ink-3 text-[13px]">{action}</div> : null}
    </div>
  )
}

export function PageHeader({
  title,
  sub,
  actions,
}: {
  title: string
  sub?: ReactNode
  actions?: ReactNode
}): ReactNode {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pt-1 pb-2">
      <div className="min-w-0">
        <h1 className="display text-ink text-[36px] leading-[1.1] text-balance sm:text-[52px]">
          {title}
        </h1>
        {sub ? <p className="text-ink-2 mt-2 text-[14px]">{sub}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}

/** One KPI tile. With `href` the whole tile links to the list behind the number. */
export function Stat({
  label,
  value,
  sub,
  href,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  href?: string
}): ReactNode {
  const body = (
    <>
      <div className="eyebrow flex items-center justify-between gap-2 truncate">
        <span className="truncate">{label}</span>
        {href ? (
          <span
            aria-hidden="true"
            className="bg-mist text-ink-2 group-hover:bg-grass group-hover:text-ink grid size-5 place-items-center rounded-full transition-colors"
          >
            →
          </span>
        ) : null}
      </div>
      <div className="display text-ink mt-3 truncate text-[32px] leading-none tabular-nums">
        {value}
      </div>
      {sub ? <div className="text-ink-3 mt-2 truncate text-[12px]">{sub}</div> : null}
    </>
  )
  if (href) {
    return (
      <Link
        href={href}
        className="well group bg-card block min-w-0 rounded-[24px] px-5 py-4 transition-shadow hover:shadow-[var(--shadow-well),0_0_0_2px_var(--grass)]"
      >
        {body}
      </Link>
    )
  }
  return <div className="well bg-card min-w-0 rounded-[24px] px-5 py-4">{body}</div>
}

/** A row of pressed-in KPI cards on cream; linked ones gain a green ring on hover. */
export function StatStrip({
  children,
  cols = 'sm:grid-cols-2 xl:grid-cols-4',
}: {
  children: ReactNode
  cols?: string
}): ReactNode {
  return <div className={`grid grid-cols-1 gap-3 ${cols}`}>{children}</div>
}

type Tone = 'neutral' | 'good' | 'warn' | 'bad' | 'brand'

const TONES: Record<Tone, string> = {
  neutral: 'bg-mist text-ink-2 border-transparent',
  good: 'bg-success-soft text-success border-transparent',
  warn: 'bg-warning-soft text-warning border-transparent',
  bad: 'bg-danger-soft text-danger border-transparent',
  brand: 'bg-primary-soft text-primary-ink border-transparent',
}

export function Pill({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: Tone
}): ReactNode {
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  )
}

export function statusTone(status: string): Tone {
  if (['active', 'trialing', 'complete', 'succeeded', 'paid'].includes(status)) return 'good'
  if (['past_due', 'unpaid', 'pending', 'crawling', 'analyzing', 'scoring'].includes(status))
    return 'warn'
  if (['failed', 'canceled', 'cancelled'].includes(status)) return 'bad'
  return 'neutral'
}

export function Empty({ children }: { children: ReactNode }): ReactNode {
  return (
    <div className="border-control text-ink-2 rounded-[18px] border border-dashed px-4 py-8 text-center text-[13px]">
      {children}
    </div>
  )
}

export function Notice({
  children,
  tone = 'warn',
}: {
  children: ReactNode
  tone?: 'warn' | 'info'
}): ReactNode {
  const cls =
    tone === 'warn'
      ? 'border-transparent bg-warning-soft text-warning'
      : 'border-line bg-card text-ink-2'
  return <div className={`rounded-[18px] border px-4 py-3 text-[13px] ${cls}`}>{children}</div>
}

export const th =
  'px-4 py-2.5 text-left text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 whitespace-nowrap'
export const thNum = `${th} text-right`
export const td = 'px-4 py-2.5 text-[13px] font-normal text-ink align-middle'
export const tdNum = `${td} text-right tabular-nums whitespace-nowrap`
export const tr = 'border-t border-line-soft transition-colors hover:bg-fog'

export function TableCard({
  children,
  minWidth = 'min-w-[880px]',
  flush = false,
}: {
  children: ReactNode
  minWidth?: string
  flush?: boolean
}): ReactNode {
  return (
    <div
      className={
        flush ? 'overflow-x-auto' : 'well bg-card overflow-x-auto rounded-[24px] px-2 py-1'
      }
    >
      <table className={`w-full border-collapse ${minWidth}`}>{children}</table>
    </div>
  )
}
