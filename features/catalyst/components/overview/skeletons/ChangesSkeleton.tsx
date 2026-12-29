import { Bone } from '@/features/catalyst/components/Bone'
import { CHANGES_SHOWN } from '@/features/catalyst/components/overview/CitationChangesTable'

const NAMES = ['w-28', 'w-36', 'w-24', 'w-32', 'w-40']

/** Citation changes while they load: the table's header, then a page of sources. */
export function ChangesSkeleton(): JSX.Element {
  return (
    <div className="@container">
      <div className="flex h-[38px] items-center justify-between px-3">
        <Bone className="h-3 w-16" />
        <Bone className="h-3 w-28" />
      </div>
      {Array.from({ length: CHANGES_SHOWN }, (_, i) => (
        <div
          key={i}
          className="flex h-[58px] items-center gap-3 border-t border-[var(--cat-card-border)] px-3"
        >
          <Bone className="hidden h-3 w-4 @lg:block" />
          <Bone className="size-5 rounded-md" />
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Bone className={`h-3 ${NAMES[i % NAMES.length]}`} />
            <Bone className="h-2.5 w-24" />
          </span>
          <Bone className="hidden h-3.5 w-24 @4xl:block" />
          <Bone className="hidden h-3 w-10 @lg:block" />
          <Bone className="h-3 w-14" />
          <Bone className="ml-4 hidden h-3 w-10 @lg:block" />
        </div>
      ))}
    </div>
  )
}
