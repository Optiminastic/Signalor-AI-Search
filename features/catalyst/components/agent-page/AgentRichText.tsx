'use client'

import dynamic from 'next/dynamic'

import { REPLY_COMPONENTS } from '@/features/catalyst/components/agent-page/reply-markdown'

interface AgentRichTextProps {
  text: string
}

const BODY = 'text-[14px] leading-[1.65] text-[var(--cat-ink)]'
/** prompt-kit reads the app's shared colour tokens; these point them at the dashboard's own. */
const KIT_COLOURS =
  '[--border:var(--cat-border)] [--card:var(--cat-card)] [--card-foreground:var(--cat-ink)] [--primary-foreground:var(--cat-hover)]'

/** The words as plain text while the Markdown renderer loads, so a reply is never blank. */
function PlainText({ text }: AgentRichTextProps): JSX.Element {
  return <div className={`${BODY} whitespace-pre-wrap`}>{text}</div>
}

/**
 * prompt-kit's Markdown (with its code block and highlighter) is loaded only when a
 * reply is shown, so the parser and highlighter stay out of every other page's bundle.
 */
const Markdown = dynamic(
  () => import('@/components/prompt-kit/markdown').then(module => module.Markdown),
  { ssr: false },
)

/**
 * An agent reply, rendered from Markdown by prompt-kit's Markdown component with the
 * dashboard's own look for each element: headings, lists, tables, links and code.
 * Model output is treated as text: raw HTML is not rendered, and only https links work.
 */
export function AgentRichText({ text }: AgentRichTextProps): JSX.Element {
  if (!text.trim()) return <PlainText text={text} />
  return (
    <div className={`${BODY} ${KIT_COLOURS}`}>
      <Markdown components={REPLY_COMPONENTS}>{text}</Markdown>
    </div>
  )
}
