import { Bone } from '@/features/catalyst/components/Bone'

const WIDTHS = ['w-4/5', 'w-3/5', 'w-2/3', 'w-4/5', 'w-1/2', 'w-3/5', 'w-2/3', 'w-4/5']

/** Any phone list while it loads. */
export function PhoneListSkeleton(): JSX.Element {
  return (
    <div>
      {WIDTHS.map((width, i) => (
        <div key={i} className="border-b border-[var(--cat-border)] py-4 last:border-0">
          <Bone className={`h-4 ${width}`} />
          <Bone className="mt-2.5 h-3 w-1/3" />
        </div>
      ))}
    </div>
  )
}
