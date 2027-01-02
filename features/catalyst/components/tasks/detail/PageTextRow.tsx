import { CopyButton } from '@/features/catalyst/components/CopyButton'
import {
  fitOf,
  WORDING,
  type Fit,
} from '@/features/catalyst/components/tasks/detail/page-texts-model'

const FIT_STYLE: Record<Fit, string> = {
  good: 'text-[#1f7a4d] dark:text-[#5fd39a]',
  short: 'text-[#8a6108] dark:text-[#F6B93B]',
  long: 'text-[#8a6108] dark:text-[#F6B93B]',
}
const FIT_WORD: Record<Fit, string> = { good: 'good length', short: 'too short', long: 'too long' }

const LABEL = 'text-[11.5px] font-medium text-[var(--cat-ink-3)]'

interface PageTextRowProps {
  url: string
  field: 'title' | 'description'
  current: string
  /** The new text, or undefined until one is written. */
  proposed: string | undefined
  onEdit: (text: string) => void
}

/** One page's text as it is now, and the new one to edit and copy. */
export function PageTextRow(props: PageTextRowProps): JSX.Element {
  const { url, field, current, proposed, onEdit } = props
  const wording = WORDING[field]
  const fit = fitOf(proposed ?? '', wording)
  return (
    <div className="mt-2 grid gap-3 md:grid-cols-2">
      <div className="min-w-0">
        <p className={LABEL}>Now</p>
        <p className="mt-1 text-[13px] leading-snug break-words text-[var(--cat-ink-2)]">
          {current || `This page has no ${wording.one}.`}
        </p>
      </div>
      {proposed !== undefined && (
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className={LABEL}>New</p>
            <span className={`text-[11.5px] tabular-nums ${FIT_STYLE[fit]}`}>
              {[...proposed.trim()].length} characters, {FIT_WORD[fit]}
            </span>
          </div>
          <div className="mt-1 flex items-start gap-2">
            <textarea
              value={proposed}
              onChange={e => onEdit(e.target.value)}
              rows={field === 'title' ? 2 : 4}
              aria-label={`New ${wording.one} for ${url}`}
              className="min-w-0 flex-1 resize-y rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2.5 py-1.5 text-[13px] leading-snug text-[var(--cat-ink)] focus:border-[#e04a3d] focus:outline-none"
            />
            <CopyButton text={proposed} label={`Copy new ${wording.one}`} iconOnly />
          </div>
        </div>
      )}
    </div>
  )
}
