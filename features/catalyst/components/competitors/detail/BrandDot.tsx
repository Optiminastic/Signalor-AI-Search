import { RIVAL_COLOR, YOU_COLOR } from '@/features/catalyst/competitor-analysis'

/** Red is always you, blue always the competitor. */
export function BrandDot({ side }: { side: 'you' | 'rival' }): JSX.Element {
  return (
    <span
      aria-hidden
      className="inline-block size-2 shrink-0 rounded-full"
      style={{ background: side === 'you' ? YOU_COLOR : RIVAL_COLOR }}
    />
  )
}
