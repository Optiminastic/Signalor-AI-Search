import Image from 'next/image'

import {
  CLAUDE_COLUMN,
  SIGNALOR_COLUMN,
  type CompareColumn,
} from '@/features/site/components/home/compare-content'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { SectionHeading } from '@/features/site/components/home/SectionHeading'
import { Check } from '@/features/site/components/icons'
import { cn } from '@/lib/utils'

function Column({ column, ours }: { column: CompareColumn; ours: boolean }): JSX.Element {
  return (
    <div className={cn('flex flex-col p-7 sm:p-9', ours && 'bg-muted/50')}>
      <div className="flex items-center gap-2.5">
        <Image src={column.logo} alt="" width={22} height={22} className="size-[22px]" />
        <h3 className="text-foreground text-lg font-semibold tracking-tight">{column.name}</h3>
      </div>
      <ul className="mt-6 flex flex-1 flex-col gap-3.5">
        {column.points.map(point => (
          <li key={point} className="flex gap-3 text-[14px] leading-relaxed">
            {ours ? (
              <Check className="text-primary-ink mt-0.5 size-4 shrink-0" />
            ) : (
              <span aria-hidden className="bg-muted-foreground/40 mt-2.5 h-px w-3 shrink-0" />
            )}
            <span className={ours ? 'text-foreground' : 'text-muted-foreground'}>{point}</span>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground border-border mt-7 border-t pt-5 text-[13px]">
        {column.footnote}
      </p>
    </div>
  )
}

/** Signalor next to asking Claude directly, in one hairline-bordered table. */
export function CompareSection(): JSX.Element {
  return (
    <section aria-labelledby="home-compare-heading" className={`${HOME_CONTAINER} py-16 sm:py-20`}>
      <SectionHeading
        id="home-compare-heading"
        title="Why not just ask Claude?"
        text="Claude answers one question at a time. SignalorAI watches your brand across every major AI engine, every day."
      />
      <div className="border-border mt-12 grid overflow-hidden rounded-xl border md:grid-cols-2 md:divide-x md:divide-[var(--border)]">
        <Column column={SIGNALOR_COLUMN} ours />
        <div className="border-border border-t md:border-t-0">
          <Column column={CLAUDE_COLUMN} ours={false} />
        </div>
      </div>
    </section>
  )
}
