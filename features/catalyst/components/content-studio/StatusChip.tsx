import type { ArticleStatus } from '@/lib/api/content-studio'

const STYLE: Record<ArticleStatus, { label: string; cls: string }> = {
  queued: { label: 'Queued', cls: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]' },
  generating: { label: 'Writing…', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  ready: { label: 'Ready', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  published: { label: 'Published', cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
  failed: { label: 'Failed', cls: 'bg-[#e04a3d]/12 text-[#e04a3d]' },
}

interface StatusChipProps {
  status: ArticleStatus
}

export function StatusChip({ status }: StatusChipProps): JSX.Element {
  const { label, cls } = STYLE[status]
  return (
    <span
      className={`inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-medium whitespace-nowrap ${cls}`}
    >
      {label}
    </span>
  )
}
