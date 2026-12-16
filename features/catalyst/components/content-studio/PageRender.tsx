'use client'

import type { ReactNode } from 'react'

import { anchor } from '@/features/catalyst/components/content-studio/draft-page'

/**
 * The draft's Markdown shown as a page. Only the agent's own format is understood
 * (## / ### headings, paragraphs, "- " lists, **bold**, [text](link)) and it is
 * rendered as React elements, never as raw HTML, so edited text can't inject markup.
 */

const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g

function safeHref(href: string): string | null {
  return href.startsWith('#') || /^https?:\/\//i.test(href) ? href : null
}

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(INLINE)) {
    out.push(text.slice(last, m.index))
    const href = m[3] ? safeHref(m[3]) : null
    if (m[1]) out.push(<strong key={m.index}>{m[1]}</strong>)
    else if (href) {
      out.push(
        <a key={m.index} href={href} className="text-[#c53f34] underline underline-offset-2">
          {m[2]}
        </a>,
      )
    } else out.push(m[2])
    last = (m.index ?? 0) + m[0].length
  }
  out.push(text.slice(last))
  return out
}

type Block = { kind: 'h2' | 'h3' | 'p'; text: string } | { kind: 'ul'; items: string[] }

function blocks(markdown: string): Block[] {
  const out: Block[] = []
  for (const chunk of markdown.split(/\n\s*\n/)) {
    const lines = chunk
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
    if (lines.length === 0) continue
    if (lines.every(l => l.startsWith('- ')))
      out.push({ kind: 'ul', items: lines.map(l => l.slice(2)) })
    else if (lines[0].startsWith('### ')) out.push({ kind: 'h3', text: lines.join(' ').slice(4) })
    else if (lines[0].startsWith('## ')) out.push({ kind: 'h2', text: lines.join(' ').slice(3) })
    else out.push({ kind: 'p', text: lines.join(' ') })
  }
  return out
}

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

function Heading({ text, next }: { text: string; next: Block | undefined }): JSX.Element {
  const intro = text === 'Introduction' && next?.kind === 'p'
  return (
    <h2
      id={anchor(text)}
      className="mt-7 mb-2 flex items-baseline gap-2 text-[19px] font-semibold text-[var(--cat-ink)]"
    >
      {text}
      {intro && next.kind === 'p' && (
        <span className="text-[11px] font-normal text-[var(--cat-ink-3)]">
          {words(next.text)} words
        </span>
      )}
    </h2>
  )
}

function render(block: Block, i: number, all: Block[]): JSX.Element {
  const key = `${block.kind}-${i}`
  if (block.kind === 'ul') {
    return (
      <ul key={key} className="my-3 list-disc space-y-1 pl-5">
        {block.items.map(item => (
          <li key={item}>{inline(item)}</li>
        ))}
      </ul>
    )
  }
  if (block.kind === 'h2') return <Heading key={key} text={block.text} next={all[i + 1]} />
  if (block.kind === 'h3') {
    return (
      <h3 key={key} className="mt-4 mb-1 text-[15px] font-semibold text-[var(--cat-ink)]">
        {block.text}
      </h3>
    )
  }
  const afterTldr = all[i - 1]?.kind === 'h2' && (all[i - 1] as { text: string }).text === 'TL;DR'
  return (
    <p
      key={key}
      className={afterTldr ? 'my-3 rounded-lg bg-[var(--cat-hover)] px-4 py-3 font-medium' : 'my-3'}
    >
      {inline(block.text)}
    </p>
  )
}

/** The page as a reader sees it: title, then the formatted body. */
export function PageRender({ title, markdown }: { title: string; markdown: string }): JSX.Element {
  const all = blocks(markdown)
  return (
    <article className="mx-auto max-w-[720px] px-2 py-4 text-[15px] leading-[1.7] text-[var(--cat-ink-2)]">
      <h1 className="text-[28px] leading-tight font-semibold text-[var(--cat-ink)]">{title}</h1>
      {all.map((block, i) => render(block, i, all))}
    </article>
  )
}
