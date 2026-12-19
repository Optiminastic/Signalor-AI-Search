'use client'

import type { PublishMode } from '@/lib/api/content-studio'

import { INPUT } from './settings-patch'

interface ModePickerProps {
  mode: PublishMode
  when: string
  canSchedule: boolean
  canGoLive: boolean
  onMode: (mode: PublishMode) => void
  onWhen: (when: string) => void
}

const OPTIONS: { value: PublishMode; label: string; hint: string }[] = [
  {
    value: 'draft',
    label: 'Save as draft',
    hint: 'Review it on your site and publish from there.',
  },
  { value: 'live', label: 'Publish now', hint: 'Goes live on your site straight away.' },
  { value: 'scheduled', label: 'Schedule', hint: 'Your site publishes it at the time you pick.' },
]

/** Draft (default), publish now, or schedule with a date and time. */
export function ModePicker(props: ModePickerProps): JSX.Element {
  const allowed = (m: PublishMode): boolean =>
    m === 'draft' || (props.canGoLive && (m === 'live' || props.canSchedule))
  return (
    <div className="flex flex-col gap-2">
      {OPTIONS.map(o => (
        <label
          key={o.value}
          className={`flex cursor-pointer items-start gap-2.5 ${allowed(o.value) ? '' : 'cursor-not-allowed opacity-45'}`}
        >
          <input
            type="radio"
            name="publish-mode"
            className="mt-1 accent-[#e04a3d]"
            checked={props.mode === o.value}
            disabled={!allowed(o.value)}
            onChange={() => props.onMode(o.value)}
          />
          <span>
            <span className="block text-[13px] font-semibold text-[var(--cat-ink)]">{o.label}</span>
            <span className="block text-[12px] text-[var(--cat-ink-3)]">{o.hint}</span>
          </span>
        </label>
      ))}
      {props.mode === 'scheduled' ? (
        <input
          type="datetime-local"
          aria-label="Publish date and time"
          className={`${INPUT} mt-1 max-w-[260px]`}
          value={props.when}
          onChange={e => props.onWhen(e.target.value)}
        />
      ) : null}
    </div>
  )
}
