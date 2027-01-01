import { ERROR_TONES } from '@/features/catalyst/components/phone/phone-error-tones'
import type { ErrorSeverity } from '@/features/catalyst/overview-errors'
import { cn } from '@/lib/utils'

const ORDER: ErrorSeverity[] = ['critical', 'warning', 'notice']

interface PhoneErrorCountsProps {
  errors: Record<ErrorSeverity, number>
  /** On the page itself (white boxes) instead of inside a white card (grey boxes). */
  onPage?: boolean
}

/** How many errors of each kind. */
export function PhoneErrorCounts({ errors, onPage }: PhoneErrorCountsProps): JSX.Element {
  return (
    <dl className="grid grid-cols-3 gap-2.5">
      {ORDER.map(key => (
        <div
          key={key}
          className={cn(
            'rounded-[15px] p-3',
            onPage
              ? 'border border-[var(--cat-card-border)] bg-[var(--cat-card)]'
              : 'bg-[var(--cat-hover)]',
          )}
        >
          <dt className="text-[13px] text-[var(--cat-ink-3)]">{ERROR_TONES[key].many}</dt>
          <dd
            className={cn(
              'mt-1 text-[27px] leading-none font-semibold tracking-tight tabular-nums',
              ERROR_TONES[key].text,
            )}
          >
            {errors[key]}
          </dd>
        </div>
      ))}
    </dl>
  )
}
