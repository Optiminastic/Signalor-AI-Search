export type ChipTone = 'good' | 'warn' | 'bad' | 'plain'

const TONES: Record<ChipTone, string> = {
  good: 'bg-[#17784c]/10 text-[#17784c] dark:text-[#5fd39c]',
  warn: 'bg-[#b45309]/10 text-[#8a5a00] dark:text-[#f0b955]',
  bad: 'bg-[#b3261e]/10 text-[#b3261e] dark:text-[#ff8a80]',
  plain: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
}

/** A short status in a tinted pill. */
export function StatusChip({ tone, children }: { tone: ChipTone; children: string }): JSX.Element {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap first-letter:uppercase ${TONES[tone]}`}
    >
      {children}
    </span>
  )
}
