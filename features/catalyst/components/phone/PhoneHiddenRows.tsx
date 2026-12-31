import { PhoneUnlock } from '@/features/catalyst/components/phone/PhoneUnlock'

const WIDTHS = ['w-4/5', 'w-3/5', 'w-2/3', 'w-1/2']

/** Where a list goes on for accounts with a plan: blurred bars (no real data) and the button. */
export function PhoneHiddenRows({ label }: { label: string }): JSX.Element {
  return (
    <div className="relative">
      <div aria-hidden className="blur-[5px]">
        {WIDTHS.map(width => (
          <div key={width} className="border-b border-[var(--cat-border)] py-4 last:border-0">
            <span className={`block h-4 rounded bg-[var(--cat-ink-3)] opacity-40 ${width}`} />
            <span className="mt-2.5 block h-3 w-1/4 rounded bg-[var(--cat-ink-3)] opacity-25" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
        <p className="text-[16px] font-semibold">See the full list with a plan</p>
        <PhoneUnlock label={label} />
      </div>
    </div>
  )
}
