'use client'

import { UnlockButton } from '@/features/catalyst/components/access/UnlockButton'
import { useAccess } from '@/features/catalyst/components/access/useAccess'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { WORDING } from '@/features/catalyst/components/tasks/detail/page-texts-model'
import type { PageTextsState } from '@/hooks/usePageTexts'
import { Sparkles } from '@/lib/icons'

interface WriteTextsBarProps {
  field: 'title' | 'description'
  state: PageTextsState
  /** Pages that have no new text yet. */
  missing: number
}

/** Offers to write the new texts; says what to do with them once they are there. */
export function WriteTextsBar({ field, state, missing }: WriteTextsBarProps): JSX.Element {
  const { many } = WORDING[field]
  const locked = useAccess('content') === 'locked'
  const done = missing === 0
  return (
    <div className="mx-5 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--cat-hover)]/60 px-4 py-3">
      <p className="min-w-0 flex-1 basis-60 text-[13px] leading-relaxed text-[var(--cat-ink-2)]">
        {done
          ? `Check the new ${many}, change what you like, then copy or export them. Nothing on your site changes until you update it. Your edits here are not saved, so export before you leave.`
          : `Signalor.ai can write new ${many} for ${missing} ${missing === 1 ? 'page' : 'pages'}. You check them before you use them.`}
        {state.error && (
          <span role="alert" className="mt-1 block text-[#c53f34] dark:text-[#ff8a7f]">
            {state.error}
          </span>
        )}
      </p>
      {!done && locked && <UnlockButton label={`new ${many}`} />}
      {!done && !locked && (
        <PrimaryButton icon={Sparkles} onClick={state.write} disabled={state.isWriting}>
          {state.isWriting ? 'Writing...' : `Write new ${many}`}
        </PrimaryButton>
      )}
    </div>
  )
}
