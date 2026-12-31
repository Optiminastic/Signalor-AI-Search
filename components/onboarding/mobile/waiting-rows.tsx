const ROWS = ['w-4/5', 'w-3/5', 'w-11/12', 'w-2/3', 'w-3/4']

/** Stands in for a list we are still writing, and says what is happening. */
export function WaitingRows({ children }: { children: string }): JSX.Element {
  return (
    <div>
      <p role="status" className="py-3.5 text-[14px] leading-snug text-neutral-600">
        {children}
      </p>
      <div aria-hidden>
        {ROWS.map(width => (
          <div
            key={width}
            className="animate-pulse space-y-2.5 border-b border-neutral-200 py-4 last:border-b-0 motion-reduce:animate-none"
          >
            <span className="block h-2.5 w-24 rounded-full bg-neutral-200/80" />
            <span className={`block h-3 rounded-full bg-neutral-200 ${width}`} />
          </div>
        ))}
      </div>
    </div>
  )
}
