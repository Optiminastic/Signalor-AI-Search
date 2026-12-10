import type { DraftSummary } from '@/lib/api/content-drafts'
import { Loader2 } from '@/lib/icons'

const STYLE: Record<DraftSummary['status'], string> = {
  queued: 'bg-[rgba(224,160,40,0.14)] text-[#8a5a00]',
  published: 'bg-[rgba(47,190,126,0.16)] text-[#17704a]',
  generating: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]',
  ready: 'bg-[rgba(47,190,126,0.12)] text-[#1e8a5c]',
  failed: 'bg-[rgba(229,72,77,0.1)] text-[#c53f34]',
}

const LABEL: Record<DraftSummary['status'], string> = {
  queued: 'Queued',
  published: 'Published',
  generating: 'Writing',
  ready: 'Ready',
  failed: 'Failed',
}

export function DraftStatusBadge({ status }: { status: DraftSummary['status'] }): JSX.Element {
  return (
    <span
      className={`inline-flex h-5 shrink-0 items-center gap-1 self-start rounded px-1.5 text-[11px] font-medium ${STYLE[status]}`}
    >
      {status === 'generating' && <Loader2 size={11} className="animate-spin" />}
      {LABEL[status]}
    </span>
  )
}
