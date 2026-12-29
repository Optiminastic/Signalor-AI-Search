import type { ReactNode } from 'react'

interface NumberedSectionProps {
  step: number
  title: string
  /** Right-aligned pill, e.g. "13 pages affected". */
  meta?: string
  id?: string
  children: ReactNode
}

/**
 * One numbered step of the action page: what we found, then how to fix it.
 * The number says the order to read them in; the card keeps each step apart.
 */
export function NumberedSection({
  step,
  title,
  meta,
  id,
  children,
}: NumberedSectionProps): JSX.Element {
  return (
    <section
      id={id}
      className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-[12px] font-semibold tracking-wide text-[var(--cat-ink-2)] uppercase">
          <span
            aria-hidden
            className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--cat-ink)] text-[11px] font-bold text-[var(--cat-card)]"
          >
            {step}
          </span>
          {title}
        </h2>
        {meta && (
          <span className="rounded-full bg-[#F6B93B]/15 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#b07d0e]">
            {meta}
          </span>
        )}
      </div>
      {children}
    </section>
  )
}
