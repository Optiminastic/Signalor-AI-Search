import Image from 'next/image'

import { GET_OUTLINE_BUTTON, GET_PRIMARY_BUTTON } from '../../button-styles'
import { ButtonBeam } from '../ButtonBeam'

import type { PendingItem } from './needs-you-data'

interface DraftCardProps {
  item: PendingItem
  onDecide: (approved: boolean) => void
}

/** The draft waiting for a decision: its exact words, why it helps, and the two answers. */
export function DraftCard({ item, onDecide }: DraftCardProps): JSX.Element {
  return (
    <article className="bg-card border-border flex flex-1 flex-col rounded-xl border p-4 shadow-md shadow-black/5 sm:p-5">
      {/* Keyed apart from the buttons, so the keyboard stays on Approve from draft to draft. */}
      <div
        key={item.title}
        className="animate-showcase-rise flex flex-1 flex-col motion-reduce:animate-none"
      >
        <div className="flex items-center gap-3">
          <span className="border-border grid size-10 shrink-0 place-items-center rounded-lg border">
            <Image src={item.logo} alt="" width={20} height={20} className="size-5" />
          </span>
          <div className="min-w-0">
            <h4 className="text-foreground text-[15.5px] leading-snug font-semibold tracking-tight">
              {item.title}
            </h4>
            <p className="text-muted-foreground text-[13px]">{item.place}</p>
          </div>
        </div>
        <blockquote className="bg-muted text-foreground mt-4 rounded-lg px-4 py-3.5 text-[14.5px] leading-relaxed text-pretty">
          {item.draft}
        </blockquote>
        <p className="text-muted-foreground mt-3 text-[13px] leading-relaxed">
          <span className="text-foreground font-medium">Why: </span>
          {item.why}
        </p>
      </div>
      <div className="mt-5 grid grid-cols-[1fr_2fr] gap-2">
        <button type="button" onClick={() => onDecide(false)} className={GET_OUTLINE_BUTTON}>
          Skip
        </button>
        <ButtonBeam>
          <button type="button" onClick={() => onDecide(true)} className={GET_PRIMARY_BUTTON}>
            Approve
          </button>
        </ButtonBeam>
      </div>
    </article>
  )
}
