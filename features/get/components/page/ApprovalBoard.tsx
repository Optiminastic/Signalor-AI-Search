'use client'

import Image from 'next/image'
import { useState } from 'react'

import { Check } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { GET_OUTLINE_BUTTON } from '../../button-styles'

import { BoardLane } from './BoardLane'
import { DraftCard } from './DraftCard'
import { FINISHED, PENDING, RUNNING, type FinishedJob, type PendingItem } from './needs-you-data'
import { RunningCard } from './RunningCard'

/** Done keeps the newest few, so the board stays the same height. */
const DONE_SHOWN = 5

function doneFrom(item: PendingItem, approved: boolean): FinishedJob {
  return approved
    ? { title: item.approved, detail: 'You approved it just now', logo: item.logo }
    : { title: item.title, detail: 'Skipped, nothing was changed', logo: item.logo }
}

function DoneRow({ job, fresh }: { job: FinishedJob; fresh: boolean }): JSX.Element {
  return (
    <li
      className={cn(
        'bg-card border-border flex items-center gap-3 rounded-xl border px-3.5 py-3',
        fresh && 'animate-showcase-rise motion-reduce:animate-none',
      )}
    >
      <Image src={job.logo} alt="" width={18} height={18} className="size-[18px] shrink-0" />
      <div className="min-w-0">
        <p className="text-foreground truncate text-[13.5px] font-medium">{job.title}</p>
        <p className="text-muted-foreground truncate text-[12.5px]">{job.detail}</p>
      </div>
    </li>
  )
}

function UpNext({ items }: { items: readonly PendingItem[] }): JSX.Element {
  // Room for both rows even when fewer are left, so Approve stays under the pointer.
  return (
    <ul className="flex min-h-[90px] flex-col gap-1.5">
      {items.map(item => (
        <li
          key={item.title}
          className="bg-card/60 border-border text-muted-foreground flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-[13px]"
        >
          <Image src={item.logo} alt="" width={16} height={16} className="size-4 shrink-0" />
          <span className="truncate">{item.title}</span>
          <span className="ml-auto shrink-0 text-[12px]">Up next</span>
        </li>
      ))}
    </ul>
  )
}

function AllClear({ onReplay }: { onReplay: () => void }): JSX.Element {
  return (
    <div className="bg-card border-border animate-showcase-rise flex flex-1 flex-col items-center justify-center rounded-xl border p-8 text-center motion-reduce:animate-none">
      <span className="bg-success/10 text-success grid size-11 place-items-center rounded-full">
        <Check size={22} />
      </span>
      <p className="text-foreground mt-4 text-[16px] font-semibold">Nothing else needs you</p>
      <p className="text-muted-foreground mt-1 text-[13.5px]">The Agent carries on by itself.</p>
      <button type="button" onClick={onReplay} className={cn(GET_OUTLINE_BUTTON, 'mt-5')}>
        Start again
      </button>
    </div>
  )
}

/** A working demo of approvals: each decision moves a draft from "Needs you" to "Done". */
export function ApprovalBoard(): JSX.Element {
  const [decided, setDecided] = useState<readonly FinishedJob[]>([])
  const [item, ...next] = PENDING.slice(decided.length)
  const left = PENDING.length - decided.length
  const done = [...decided, ...FINISHED]
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)]">
      <BoardLane title="Working" count={RUNNING.length} className="order-2 lg:order-1">
        {RUNNING.map(job => (
          <RunningCard key={job.agent} job={job} />
        ))}
      </BoardLane>
      <BoardLane
        title="Needs you"
        count={left}
        highlighted={left > 0}
        className="order-1 min-h-[450px] lg:order-2"
      >
        {item ? (
          <DraftCard
            item={item}
            onDecide={approved => setDecided([doneFrom(item, approved), ...decided])}
          />
        ) : (
          <AllClear onReplay={() => setDecided([])} />
        )}
        {item && <UpNext items={next} />}
      </BoardLane>
      <BoardLane title="Done" count={done.length} className="order-3">
        <ul className="flex flex-col gap-1.5" aria-live="polite">
          {done.slice(0, DONE_SHOWN).map((job, index) => (
            <DoneRow key={job.title} job={job} fresh={index < decided.length} />
          ))}
        </ul>
      </BoardLane>
    </div>
  )
}
