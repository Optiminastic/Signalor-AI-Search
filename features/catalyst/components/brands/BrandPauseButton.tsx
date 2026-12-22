'use client'

import type { Brand } from '@/features/catalyst/brands-data'
import { useBrandSchedule } from '@/hooks/useBrandSettings'
import { Loader2 } from '@/lib/icons'

interface BrandPauseButtonProps {
  brand: Brand
}

/**
 * Pauses or resumes the brand's scheduled analyses. Its data and dashboard stay;
 * only the recurring re-analysis stops until it is resumed.
 */
export function BrandPauseButton({ brand }: BrandPauseButtonProps): JSX.Element {
  const s = useBrandSchedule(brand)
  const paused = s.schedule !== null && !s.schedule.isActive
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={s.isLoading || s.isSaving}
        onClick={() => s.setActive(paused)}
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3.5 text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {s.isSaving && <Loader2 size={13} className="animate-spin" />}
        {paused ? 'Resume brand' : 'Pause brand'}
      </button>
      {s.error && (
        <span role="alert" className="text-[12px] text-[#c53f34]">
          {s.error}
        </span>
      )}
    </div>
  )
}
