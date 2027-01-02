import type { ChangeEvent } from 'react'

import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { pagePath } from '@/features/catalyst/components/tasks/detail/action-page-model'
import {
  fitOf,
  pageType,
  stateTag,
  WORDING,
  type CurrentTextInfo,
  type Fit,
  type TextField,
} from '@/features/catalyst/components/tasks/detail/page-texts-model'

const CHIP = 'inline-flex rounded border px-1.5 py-px text-[11px] font-medium'
const GREEN =
  'border-[#bfe6d1] bg-[#effaf4] text-[#1f7a4d] dark:border-[#2c5a43] dark:bg-[#17291f] dark:text-[#5fd39a]'
const AMBER =
  'border-[#f2dfae] bg-[#fef9ea] text-[#8a6108] dark:border-[#5c4a1e] dark:bg-[#2b2413] dark:text-[#F6B93B]'
const GREY = 'border-[var(--cat-border)] bg-[var(--cat-hover)] text-[var(--cat-ink-2)]'
const FIT_STYLE: Record<Fit, string> = { good: GREEN, short: GREY, long: AMBER }

const INPUT =
  'block w-full min-w-0 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 py-2 text-[13px] leading-snug text-[var(--cat-ink)] focus:border-[#e04a3d] focus:outline-none'

/** Page, what it has now and the new text side by side; stacked on a narrow card. */
export const TEXT_GRID =
  'grid grid-cols-1 gap-x-4 gap-y-2.5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2.1fr)]'

function PageName({ url }: { url: string }): JSX.Element {
  const path = pagePath(url)
  return (
    <div className="min-w-0">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        title={url}
        className="font-mono text-[12.5px] leading-snug break-all text-[var(--cat-ink)] hover:underline"
      >
        {path}
      </a>
      <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)]">{pageType(path)}</p>
    </div>
  )
}

function CurrentText(info: CurrentTextInfo): JSX.Element {
  const { field, text, state, isLead } = info
  const tag = stateTag(info)
  const problem = state && state !== 'good' ? AMBER : GREY
  const unknown = state === 'unread' ? "We couldn't read this page." : ''
  return (
    <div className="min-w-0">
      <p
        title={text}
        className={`text-[13px] leading-snug break-words text-[var(--cat-ink-2)] ${field === 'description' ? 'line-clamp-4' : 'line-clamp-2'}`}
      >
        <span className="text-[var(--cat-ink-3)] @3xl:hidden">Now: </span>
        {text || unknown || `No ${WORDING[field].one}`}
      </p>
      {tag && (
        <span
          className={`${CHIP} mt-1 tabular-nums ${state === 'good' && !isLead ? GREEN : problem}`}
        >
          {tag}
        </span>
      )}
    </div>
  )
}

interface NewTextProps {
  url: string
  field: TextField
  text: string | undefined
  isWriting: boolean
  onEdit: (text: string) => void
}

function NewText({ url, field, text, isWriting, onEdit }: NewTextProps): JSX.Element | null {
  if (text === undefined) {
    return isWriting ? (
      <div className="h-9 animate-pulse rounded-lg bg-[var(--cat-hover)] motion-reduce:animate-none" />
    ) : null
  }
  const { fit, label } = fitOf(field, text)
  const props = {
    value: text,
    'aria-label': `New ${WORDING[field].one} for ${url}`,
    className: INPUT,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onEdit(e.target.value),
  }
  return (
    <div className="flex min-w-0 items-start gap-2">
      <div className="min-w-0 flex-1">
        {field === 'description' ? <textarea rows={3} {...props} /> : <input {...props} />}
        <span className={`${CHIP} mt-1 tabular-nums ${FIT_STYLE[fit]}`}>{label}</span>
      </div>
      <CopyButton text={text} label="Copy" />
    </div>
  )
}

export interface PageTextRowProps extends NewTextProps, Pick<CurrentTextInfo, 'state' | 'isLead'> {
  current: string | undefined
}

/** One page: its address, the text it has now, and the new one to edit and copy. */
export function PageTextRow(props: PageTextRowProps): JSX.Element {
  const { url, field, current, state, isLead, text, isWriting, onEdit } = props
  return (
    <div className={TEXT_GRID}>
      <PageName url={url} />
      <CurrentText field={field} text={current} state={state} isLead={isLead} />
      <NewText url={url} field={field} text={text} isWriting={isWriting} onEdit={onEdit} />
    </div>
  )
}
