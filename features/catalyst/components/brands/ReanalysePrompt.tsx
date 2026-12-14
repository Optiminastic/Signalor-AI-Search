'use client'

import type { Brand } from '@/features/catalyst/brands-data'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useReanalyseBrand } from '@/hooks/useReanalyseBrand'
import { Loader2, RefreshCw } from '@/lib/icons'

interface ReanalysePromptProps {
  brand: Brand
  url: string
  onDismiss: () => void
}

/** Shown after the website changes: the dashboard still describes the old site until a new analysis runs. */
export function ReanalysePrompt({ brand, url, onDismiss }: ReanalysePromptProps): JSX.Element {
  const r = useReanalyseBrand(brand)
  return (
    <div
      role="status"
      className="mt-4 rounded-md border border-[var(--cat-border)] bg-[var(--cat-hover)] px-4 py-3"
    >
      <p className="text-[13px] font-medium text-[var(--cat-ink)]">
        Website changed. Analyse it now?
      </p>
      <PromptText url={url} />
      {r.error && (
        <p role="alert" className="mt-2 text-[12px] text-[#c53f34]">
          {r.error}
        </p>
      )}
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onDismiss}
          disabled={r.isStarting}
          className="h-[34px] rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3.5 text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:opacity-60"
        >
          Later
        </button>
        <PrimaryButton
          icon={r.isStarting ? undefined : RefreshCw}
          disabled={r.isStarting}
          onClick={() => void r.start(url)}
        >
          {r.isStarting && <Loader2 size={14} className="animate-spin" />}
          Analyse now
        </PrimaryButton>
      </div>
    </div>
  )
}

function PromptText({ url }: { url: string }): JSX.Element {
  return (
    <p className="mt-1 text-[12px] leading-relaxed text-[var(--cat-ink-3)]">
      Your dashboard still shows the last analysis of the old website. Run a fresh analysis of{' '}
      <span className="font-medium text-[var(--cat-ink-2)]">{url}</span> now, or it will run at the
      next scheduled analysis.
    </p>
  )
}
