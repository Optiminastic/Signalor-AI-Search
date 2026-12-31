import type { ErrorSeverity } from '@/features/catalyst/overview-errors'

export interface ErrorTone {
  one: string
  many: string
  text: string
  dot: string
}

/** The words and colours of each kind of site error on a phone. */
export const ERROR_TONES: Record<ErrorSeverity, ErrorTone> = {
  critical: {
    one: 'Critical',
    many: 'Critical',
    text: 'text-[#c81e1e] dark:text-[#f87171]',
    dot: 'bg-[#c81e1e] dark:bg-[#f87171]',
  },
  warning: {
    one: 'Warning',
    many: 'Warnings',
    text: 'text-[#b45309] dark:text-[#fbbf24]',
    dot: 'bg-[#d97706] dark:bg-[#fbbf24]',
  },
  notice: {
    one: 'Notice',
    many: 'Notices',
    text: 'text-[var(--cat-ink-2)]',
    dot: 'bg-[var(--cat-ink-3)]',
  },
}
