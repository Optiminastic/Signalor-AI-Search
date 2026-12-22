'use client'

import { ShoppingBag } from '@/lib/icons'

interface GoogleShoppingButtonProps {
  running: boolean
  disabled: boolean
  onStart: () => void
}

/** Secondary action next to the audit button: check the audited products in Google Shopping. */
export function GoogleShoppingButton({
  running,
  disabled,
  onStart,
}: GoogleShoppingButtonProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onStart}
      disabled={disabled || running}
      className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3 text-[13px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <ShoppingBag size={16} aria-hidden />
      {running ? 'Checking Google Shopping…' : 'Check Google Shopping'}
    </button>
  )
}
