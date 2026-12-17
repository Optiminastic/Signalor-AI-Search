import type { PageSection, SectionEdit } from '@/lib/api/content-sections'

import { SegmentText } from './SegmentText'

interface SectionContentProps {
  section: PageSection
}

interface BlockProps {
  tag: string
  text: string
  edit: SectionEdit | undefined
}

const HEADINGS = new Set(['h1', 'h2', 'h3', 'h4', 'summary', 'dt', 'th'])

function BlockText({ text, edit }: Omit<BlockProps, 'tag'>): JSX.Element {
  if (!edit) return <>{text}</>
  return (
    <>
      <SegmentText segments={edit.segments} />
      <span className="mt-1 block text-[11px] text-[var(--cat-ink-3)] line-through">{text}</span>
    </>
  )
}

function Block({ tag, text, edit }: BlockProps): JSX.Element {
  const changed = edit ? 'rounded-md bg-[#e04a3d]/[0.04] px-2 py-1.5 ring-1 ring-[#e04a3d]/20' : ''
  if (HEADINGS.has(tag)) {
    return (
      <p className={`font-semibold text-[var(--cat-ink)] ${changed}`}>
        <BlockText text={text} edit={edit} />
      </p>
    )
  }
  if (tag === 'li') {
    return (
      <p className={`flex gap-2 ${changed}`}>
        <span aria-hidden className="text-[var(--cat-ink-3)]">
          •
        </span>
        <span>
          <BlockText text={text} edit={edit} />
        </span>
      </p>
    )
  }
  return (
    <p className={changed}>
      <BlockText text={text} edit={edit} />
    </p>
  )
}

/** The section's whole content as on the page, with rewritten blocks highlighted in place. */
export function SectionContent({ section }: SectionContentProps): JSX.Element {
  const edits = new Map(section.edits.map(e => [e.block, e]))
  return (
    <div className="flex flex-col gap-2 px-4 py-3 text-[13px] leading-relaxed text-[var(--cat-ink)]">
      {section.blocks.map(b => (
        <Block key={b.index} tag={b.tag} text={b.text} edit={edits.get(b.index)} />
      ))}
      {section.edits.length === 0 && (
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          This section already covers what buyers ask. No change needed.
        </p>
      )}
    </div>
  )
}
