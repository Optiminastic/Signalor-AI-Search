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

/** The square behind a page's icon, as the severity tag above it. */
export const FIX_TILES: Record<ErrorSeverity, string> = {
  critical: 'bg-[#fde8e6] text-[#c81e1e] dark:bg-[#3d1815] dark:text-[#f79a90]',
  warning: 'bg-[#fdf0dc] text-[#9a4708] dark:bg-[#3a2810] dark:text-[#f3b562]',
  notice: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
}

/** The words under a page's address. */
export const FIX_WORDS: Record<ErrorSeverity, string> = {
  critical: 'text-[#c81e1e] dark:text-[#f79a90]',
  warning: 'text-[#9a4708] dark:text-[#f3b562]',
  notice: 'text-[var(--cat-ink-2)]',
}

/** "1 page", "14 pages". */
export function pagesWord(pages: number): string {
  return `${pages} ${pages === 1 ? 'page' : 'pages'}`
}
