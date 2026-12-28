import type { PromptVolumeRow } from '@/lib/api/onboarding-profile'
import { Pencil, X } from '@/lib/icons'

import { PromptVolume } from './prompt-volume'

/** Shared by the heading and every row, so the columns line up. */
export const PROMPT_GRID =
  'grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 px-3 @2xl:grid-cols-[1.25rem_minmax(0,1fr)_8.5rem_5.25rem_3.5rem] @4xl:grid-cols-[1.25rem_minmax(0,1fr)_11.5rem_5.75rem_3.5rem] @2xl:px-4'

const ICON_BUTTON = 'rounded p-1.5 text-neutral-500 transition'

interface PromptRowProps {
  index: number
  prompt: string
  row: PromptVolumeRow | undefined
  market: string
  loading: boolean
  onEdit: () => void
  onRemove: () => void
}

/** One prompt with its keyword and searches; on narrow cards those two sit under the prompt. */
export function PromptRow(props: PromptRowProps): JSX.Element {
  const { index, prompt, row, market, loading, onEdit, onRemove } = props
  return (
    <div className={`${PROMPT_GRID} py-2.5`}>
      <span className="text-right font-mono text-[11px] text-neutral-500">{index + 1}</span>
      <span className="text-foreground min-w-0 text-[13px] leading-5 break-words @2xl:text-sm">
        {prompt}
      </span>
      <div className="col-start-2 row-start-2 mt-1 flex min-w-0 flex-wrap items-center gap-x-3 @2xl:contents">
        <span className="min-w-0 text-xs break-words text-neutral-500 @2xl:text-[13px]">
          {row?.keyword}
        </span>
        <span>
          <PromptVolume row={row} market={market} loading={loading} />
        </span>
      </div>
      <div className="col-start-3 row-start-1 flex justify-end @2xl:col-start-5">
        <button
          type="button"
          onClick={onEdit}
          className={`${ICON_BUTTON} hover:bg-neutral-100`}
          aria-label={`Edit prompt ${index + 1}`}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          className={`${ICON_BUTTON} hover:bg-destructive/10`}
          aria-label={`Remove prompt ${index + 1}`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
