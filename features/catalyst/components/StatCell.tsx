import type { ReactNode } from 'react'

import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'

export interface StatCellProps {
  label: string
  help: string
  value: string
  footer: ReactNode
  /** Makes the number and footer a button (the info tip is a button of its own). */
  onClick?: () => void
}

/** One cell of a statistics strip: label with info tip, big number, footer. */
export function StatCell({ label, help, value, footer, onClick }: StatCellProps): JSX.Element {
  const body = (
    <>
      <span className="block text-[24px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
        {value}
      </span>
      <span className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[var(--cat-ink-3)]">
        {footer}
      </span>
    </>
  )
  return (
    <div className="flex min-w-0 flex-col gap-1.5 px-4 py-3.5">
      <p className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--cat-ink-2)]">
        {label}
        <InfoTip text={help} />
      </p>
      {onClick ? (
        <button type="button" onClick={onClick} className="w-fit text-left hover:opacity-80">
          {body}
        </button>
      ) : (
        <div>{body}</div>
      )}
    </div>
  )
}
