import Image from 'next/image'

import { cn } from '@/lib/utils'

import { DRAFTED_FIXES, SCHEMA_LINES } from './showcase-data'
import { ShowcasePanel } from './ShowcasePanel'

function WaitingList(): JSX.Element {
  return (
    <ul>
      {DRAFTED_FIXES.map((fix, index) => (
        <li
          key={fix.title}
          className={cn(
            'border-border flex items-start gap-3 border-b px-4 py-3 last:border-b-0',
            index === 0 ? 'bg-muted/60' : 'hidden sm:flex',
          )}
        >
          <Image src={fix.logo} alt="" width={16} height={16} className="mt-0.5 size-4" />
          <div className="min-w-0">
            <p className="text-foreground text-[13px] leading-snug font-medium">{fix.title}</p>
            <p className="text-muted-foreground mt-0.5 text-[12px]">
              {fix.detail}, for {fix.target}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

function ExactChange(): JSX.Element {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
      <p className="text-foreground text-[13.5px] leading-relaxed">
        AI engines cannot tell which company owns this site. This adds your business details to the
        About page.
      </p>
      <pre className="bg-success/10 text-foreground overflow-hidden rounded-lg px-3 py-3 font-mono text-[12px] leading-[1.7] whitespace-pre-wrap">
        {SCHEMA_LINES.map((line, index) => (
          <span key={index} className="block">
            <span className="text-success mr-2 select-none">+</span>
            {line}
          </span>
        ))}
      </pre>
      <div className="mt-auto flex items-center justify-end gap-2">
        <span className="text-foreground bg-card inline-flex h-[34px] items-center rounded-lg border border-[var(--cat-control-border)] px-3.5 text-[13px] font-medium">
          Edit
        </span>
        <span className="auth-cta-btn inline-flex h-[34px] items-center rounded-lg px-3.5 text-[13px] font-semibold">
          Approve
        </span>
      </div>
    </div>
  )
}

/** The fixes waiting for a yes, and the exact change behind the first one. */
export function ApprovalsView(): JSX.Element {
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] gap-3 sm:gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-1">
      <ShowcasePanel title="Waiting for you" aside={DRAFTED_FIXES.length}>
        <WaitingList />
      </ShowcasePanel>
      <ShowcasePanel title="The exact change" aside="About page">
        <ExactChange />
      </ShowcasePanel>
    </div>
  )
}
