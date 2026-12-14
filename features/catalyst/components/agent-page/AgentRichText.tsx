import { Fragment } from 'react'

import {
  toSections,
  type Block,
  type Section,
} from '@/features/catalyst/components/agent-page/rich-text'

/**
 * Safe, structured formatting for agent replies: sections with a small heading,
 * paragraphs, bullets and numbered steps, with **bold** inside any of them.
 * Builds React elements (never raw HTML), so model output cannot inject markup.
 */
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https:\/\/[^\s)]+\))/g
const LINK = /^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/

interface AgentRichTextProps {
  text: string
}

function span(part: string, key: number): JSX.Element {
  if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
    return (
      <strong key={key} className="font-semibold text-[var(--cat-ink)]">
        {part.slice(2, -2)}
      </strong>
    )
  }
  if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
    return (
      <code key={key} className="rounded bg-[var(--cat-hover)] px-1 py-0.5 text-[12.5px]">
        {part.slice(1, -1)}
      </code>
    )
  }
  const link = LINK.exec(part)
  if (link) {
    return (
      <a
        key={key}
        href={link[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[var(--cat-ink)] underline underline-offset-2"
      >
        {link[1]}
      </a>
    )
  }
  return <Fragment key={key}>{part}</Fragment>
}

/** **bold**, `code` and [links](https://...) inside a line; everything else is plain text. */
function inline(text: string): JSX.Element[] {
  return text.split(INLINE).map(span)
}

function Bullets({ items }: { items: string[] }): JSX.Element {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5">
          <span
            aria-hidden
            className="mt-[9px] size-1 shrink-0 rounded-full bg-[var(--cat-ink-3)]"
          />
          <span className="min-w-0">{inline(item)}</span>
        </li>
      ))}
    </ul>
  )
}

function Steps({ items }: { items: string[] }): JSX.Element {
  return (
    <ol className="flex flex-col gap-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5">
          <span className="mt-[2px] grid size-[18px] shrink-0 place-items-center rounded-full bg-[var(--cat-hover)] text-[11px] font-semibold text-[var(--cat-ink-2)] tabular-nums">
            {i + 1}
          </span>
          <span className="min-w-0">{inline(item)}</span>
        </li>
      ))}
    </ol>
  )
}

/** A table: a header row when the reply gave one, then hairline-separated rows. */
function Table({ head, rows }: { head: string[]; rows: string[][] }): JSX.Element {
  return (
    <div className="overflow-x-auto rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)]/70">
      <table className="w-full text-[13px]">
        {head.length > 0 && (
          <thead className="bg-[var(--cat-hover)] text-left text-[11px] tracking-wide text-[var(--cat-ink-3)] uppercase">
            <tr>
              {head.map((cell, i) => (
                <th key={i} className="px-3 py-1.5 font-semibold">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-[var(--cat-border)]">
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={`px-3 py-1.5 align-top tabular-nums ${i === 0 ? 'w-[34%] text-[var(--cat-ink-2)]' : 'text-[var(--cat-ink)]'}`}
                >
                  {inline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A takeaway led by a label ("The gap", "Good news"), set apart from the running text. */
function Note({ label, text }: { label: string; text: string }): JSX.Element {
  return (
    <p className="border-l-2 border-[var(--cat-ink-3)]/40 pl-3">
      <span className="font-semibold text-[var(--cat-ink)]">{label}. </span>
      {inline(text)}
    </p>
  )
}

function BlockView({ block }: { block: Exclude<Block, { kind: 'h' }> }): JSX.Element {
  if (block.kind === 'table') return <Table head={block.head} rows={block.rows} />
  if (block.kind === 'note') return <Note label={block.label} text={block.text} />
  if (block.kind === 'ul') return <Bullets items={block.items} />
  if (block.kind === 'ol') return <Steps items={block.items} />
  return <p>{inline(block.text)}</p>
}

function SectionView({ section }: { section: Section }): JSX.Element {
  return (
    <section className="flex flex-col gap-2">
      {section.title && (
        <h3 className="text-[14.5px] font-semibold text-[var(--cat-ink)]">{section.title}</h3>
      )}
      {section.blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </section>
  )
}

export function AgentRichText({ text }: AgentRichTextProps): JSX.Element {
  return (
    <div className="flex flex-col gap-4 text-[14px] leading-[1.65] text-[var(--cat-ink)]">
      {toSections(text).map((section, i) => (
        <SectionView key={i} section={section} />
      ))}
    </div>
  )
}
