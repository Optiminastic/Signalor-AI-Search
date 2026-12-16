import type { SectionSegment } from '@/lib/api/content-sections'

const KIND_CLASS: Record<SectionSegment['kind'], string> = {
  text: '',
  primary: 'rounded bg-[#3b82f6]/15 px-1 font-medium text-[#1d4ed8] dark:text-[#93c5fd]',
  local: 'rounded bg-[#10b981]/15 px-1 font-medium text-[#047857] dark:text-[#6ee7b7]',
  link: 'rounded bg-[#a855f7]/15 px-1 font-medium text-[#7e22ce] underline decoration-dotted underline-offset-2 dark:text-[#d8b4fe]',
}

interface SegmentTextProps {
  segments: SectionSegment[]
}

/** A rewrite with its added phrases highlighted: primary blue, local green, links purple. */
export function SegmentText({ segments }: SegmentTextProps): JSX.Element {
  return (
    <>
      {segments.map((s, i) =>
        s.kind === 'text' ? (
          <span key={i}>{s.text}</span>
        ) : (
          <span
            key={i}
            className={KIND_CLASS[s.kind]}
            title={s.path ? `Links to ${s.path}` : undefined}
          >
            {s.text}
          </span>
        ),
      )}
    </>
  )
}

/** The colour key shown above the section cards. */
export function SegmentLegend(): JSX.Element {
  const items: Array<[string, string]> = [
    ['Primary', 'bg-[#3b82f6]'],
    ['Hyper-local', 'bg-[#10b981]'],
    ['Link', 'bg-[#a855f7]'],
  ]
  return (
    <div className="flex items-center gap-3 text-[11px] text-[var(--cat-ink-3)]">
      {items.map(([label, dot]) => (
        <span key={label} className="inline-flex items-center gap-1">
          <span className={`size-2 rounded-full ${dot}`} />
          {label}
        </span>
      ))}
    </div>
  )
}
