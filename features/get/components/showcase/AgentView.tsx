import Image from 'next/image'
import type { ReactNode } from 'react'

import { ENGINES } from '@/features/site/components/home/engines'
import { ArrowUp, Plus } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { DRAFTED_FIXES } from './showcase-data'

/** The reply arrives piece by piece: each step waits a little longer. */
const STEP_DELAYS = {
  checked: '[animation-delay:500ms]',
  answer: '[animation-delay:1100ms]',
  drafts: '[animation-delay:1700ms]',
} as const

function Step({
  at,
  children,
}: {
  at: keyof typeof STEP_DELAYS
  children: ReactNode
}): JSX.Element {
  return (
    <div className={cn('animate-showcase-rise motion-reduce:animate-none', STEP_DELAYS[at])}>
      {children}
    </div>
  )
}

function CheckedEngines(): JSX.Element {
  return (
    <p className="text-muted-foreground flex items-center gap-2.5 text-[13px]">
      <span className="flex items-center gap-1.5">
        {ENGINES.map(engine => (
          <Image
            key={engine.name}
            src={engine.logo}
            alt=""
            width={16}
            height={16}
            className="size-4"
          />
        ))}
      </span>
      Checked {ENGINES.length} engines
    </p>
  )
}

function DraftList(): JSX.Element {
  return (
    <ul className="border-border bg-card divide-border divide-y rounded-xl border">
      {DRAFTED_FIXES.map(fix => (
        <li key={fix.title} className="flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="min-w-0">
            <p className="text-foreground truncate text-[13px] font-medium">{fix.title}</p>
            <p className="text-muted-foreground text-[12px]">{fix.detail}, drafted</p>
          </div>
          <span className="border-border text-muted-foreground flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[12px]">
            <Image src={fix.logo} alt="" width={14} height={14} className="size-3.5" />
            <span className="hidden sm:inline">{fix.target}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function Composer(): JSX.Element {
  return (
    <div className="border-border bg-card shrink-0 rounded-xl border p-3 shadow-sm">
      <p className="text-muted-foreground text-[13.5px]">
        Ask about your visibility, prompts or plan
      </p>
      <div className="mt-4 flex items-center justify-between">
        <span className="border-border text-muted-foreground grid size-7 place-items-center rounded-lg border">
          <Plus size={14} />
        </span>
        <span className="bg-foreground text-background grid size-7 place-items-center rounded-lg">
          <ArrowUp size={14} />
        </span>
      </div>
    </div>
  )
}

/** A chat with the Agent: one question, what it checked, and the fixes it drafted. */
export function AgentView(): JSX.Element {
  return (
    <div className="mx-auto flex h-full w-full max-w-2xl flex-col gap-4">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
        <p className="bg-muted text-foreground ml-auto w-fit max-w-[85%] rounded-xl px-3.5 py-2.5 text-[13.5px]">
          Where are we losing to Acme CRM, and what should we fix first?
        </p>
        <Step at="checked">
          <CheckedEngines />
        </Step>
        <Step at="answer">
          <p className="text-foreground text-[14px] leading-relaxed">
            AI names you in <strong className="font-semibold">62%</strong> of answers, up 8 points.
            Two buyer questions still go to Acme CRM. I drafted three fixes, and nothing goes out
            until you approve it.
          </p>
        </Step>
        <Step at="drafts">
          <DraftList />
        </Step>
      </div>
      <Composer />
    </div>
  )
}
