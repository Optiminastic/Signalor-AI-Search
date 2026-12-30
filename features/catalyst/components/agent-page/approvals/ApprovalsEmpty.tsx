import { CircleCheck, Eye, PenLine, Send, type LucideIcon } from 'lucide-react'

const STEPS: { icon: LucideIcon; title: string; detail: string }[] = [
  { icon: PenLine, title: 'The agent drafts', detail: 'An email, article or post.' },
  { icon: Eye, title: 'You review', detail: 'Read it, edit it, decide.' },
  { icon: Send, title: 'It goes out', detail: 'Only the draft you approved.' },
]

/** Nothing to approve: says so, and shows how a draft will reach the owner. */
export function ApprovalsEmpty(): JSX.Element {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-[var(--cat-border)] px-6 py-10 text-center">
      <span className="text-success grid size-10 place-items-center rounded-full bg-[var(--cat-hover)]">
        <CircleCheck size={20} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h3 className="mt-3 text-[15px] font-semibold text-[var(--cat-ink)]">
        You&apos;re all caught up
      </h3>
      <p className="mt-1 max-w-[380px] text-[13px] leading-snug text-[var(--cat-ink-2)]">
        When Signalor.ai prepares content or outreach for your review, it will appear here.
      </p>
      <ol className="mt-6 grid w-full max-w-[460px] grid-cols-3 gap-2">
        {STEPS.map(({ icon: Icon, title, detail }, index) => (
          <li key={title} className="flex flex-col items-center gap-1 px-1">
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--cat-ink)]">
              <Icon
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className="text-[var(--cat-ink-3)]"
              />
              <span className="sr-only">Step {index + 1}: </span>
              {title}
            </span>
            <span className="text-[11.5px] leading-snug text-[var(--cat-ink-3)]">{detail}</span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-[11.5px] text-[var(--cat-ink-3)]">
        Nothing is sent or published until you approve that exact draft.
      </p>
    </div>
  )
}
