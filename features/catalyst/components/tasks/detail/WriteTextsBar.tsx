'use client'

import { UnlockButton } from '@/features/catalyst/components/access/UnlockButton'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { PageTextsState } from '@/hooks/usePageTexts'
import { Sparkles } from '@/lib/icons'

interface WriteTextsBarProps {
  state: PageTextsState
  /** Pages whose main text is still to be written. */
  missing: number
  locked: boolean
}

const pagesOf = (n: number): string => `${n} ${n === 1 ? 'page' : 'pages'}`

function message({ state, missing, locked }: WriteTextsBarProps): string {
  if (locked) return `A plan includes ready texts for these ${pagesOf(missing)}.`
  if (state.isWriting) {
    return `Reading ${pagesOf(missing)} and writing what each one needs. They appear here as they are ready.`
  }
  if (missing > 0) return `${pagesOf(missing)} still without a new text.`
  return 'Check each text, change what you like, then copy it or export them all. Nothing on your site changes until you update it. Your edits here are not saved, so export before you leave.'
}

/** Says where the new texts stand, and offers to write the ones still missing. */
export function WriteTextsBar(props: WriteTextsBarProps): JSX.Element {
  const { state, missing, locked } = props
  return (
    <div
      role="status"
      className="mx-5 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--cat-hover)]/60 px-4 py-3"
    >
      <p className="min-w-0 flex-1 basis-60 text-[13px] leading-relaxed text-[var(--cat-ink-2)]">
        {message(props)}
        {state.error && !state.isWriting && (
          <span role="alert" className="mt-1 block text-[#c53f34] dark:text-[#ff8a7f]">
            {state.error}
          </span>
        )}
      </p>
      {missing > 0 && locked && <UnlockButton label="ready texts" />}
      {missing > 0 && !locked && !state.isWriting && (
        <PrimaryButton icon={Sparkles} onClick={state.write}>
          Write them
        </PrimaryButton>
      )}
    </div>
  )
}
