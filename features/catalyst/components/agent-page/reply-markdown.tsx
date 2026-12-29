import type { Components } from 'react-markdown'

import { CodeBlock, CodeBlockCode } from '@/components/prompt-kit/code-block'
import { ToolText } from '@/features/catalyst/components/agent-page/ToolText'
import { useCatalystTheme } from '@/features/catalyst/components/CatalystThemeProvider'

/**
 * How each Markdown element of a reply looks, in the dashboard's own type and colours.
 * Passed to prompt-kit's Markdown, which does the parsing. Raw HTML in a reply is never
 * rendered (react-markdown drops it), and a link only becomes clickable when it is https.
 */

const HEADING = 'mt-5 mb-2 text-[14.5px] font-semibold text-[var(--cat-ink)] first:mt-0'
const CELL = 'px-3 py-1.5 align-top'

function isSafeLink(href: string | undefined): href is string {
  return typeof href === 'string' && href.startsWith('https://')
}

const LANGUAGE = /language-(\w+)/

/** The language a fenced block names, for the highlighter; plain text when it names none. */
function languageOf(className: string | undefined): string {
  return LANGUAGE.exec(className ?? '')?.[1] ?? 'plaintext'
}

const CODE_THEME = { light: 'github-light', dark: 'github-dark' }

/** Code on one line is inline; a fenced block goes to prompt-kit's code block, in the theme's colours. */
const ReplyCode: NonNullable<Components['code']> = ({ className, children, node }) => {
  const { dark } = useCatalystTheme()
  const position = node?.position
  if (!position || position.start.line === position.end.line) {
    return (
      <code className="rounded bg-[var(--cat-hover)] px-1 py-0.5 font-mono text-[12.5px]">
        {children}
      </code>
    )
  }
  return (
    <CodeBlock className="my-3">
      <CodeBlockCode
        code={String(children ?? '')}
        language={languageOf(className)}
        theme={dark ? CODE_THEME.dark : CODE_THEME.light}
        // The highlighter paints its own background; the card's shows instead.
        className="[&>pre]:!bg-transparent"
      />
    </CodeBlock>
  )
}

export const REPLY_COMPONENTS: Partial<Components> = {
  code: ReplyCode,
  pre: ({ children }) => <>{children}</>,
  h1: ({ children }) => (
    <h3 className={HEADING}>
      <ToolText>{children}</ToolText>
    </h3>
  ),
  h2: ({ children }) => (
    <h3 className={HEADING}>
      <ToolText>{children}</ToolText>
    </h3>
  ),
  h3: ({ children }) => (
    <h3 className={HEADING}>
      <ToolText>{children}</ToolText>
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className={HEADING}>
      <ToolText>{children}</ToolText>
    </h4>
  ),
  p: ({ children }) => (
    <p className="my-2 first:mt-0 last:mb-0">
      <ToolText>{children}</ToolText>
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-[var(--cat-ink)]">
      <ToolText>{children}</ToolText>
    </strong>
  ),
  em: ({ children }) => (
    <em>
      <ToolText>{children}</ToolText>
    </em>
  ),
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1.5 pl-5 marker:text-[var(--cat-ink-3)]">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1.5 pl-5 marker:text-[var(--cat-ink-3)] marker:tabular-nums">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="pl-0.5">
      <ToolText>{children}</ToolText>
    </li>
  ),
  a: ({ href, children }) =>
    isSafeLink(href) ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[var(--cat-ink)] underline decoration-[var(--cat-ink-3)] underline-offset-2 hover:decoration-[var(--cat-ink)]"
      >
        {children}
      </a>
    ) : (
      <span>{children}</span>
    ),
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-[var(--cat-ink-3)]/40 pl-3 text-[var(--cat-ink-2)]">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-4 border-[var(--cat-border)]" />,
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)]/70">
      <table className="w-full text-[13px]">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[var(--cat-hover)] text-left text-[12px] text-[var(--cat-ink-3)]">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-[var(--cat-border)]">{children}</tbody>
  ),
  th: ({ children }) => (
    <th className={`${CELL} font-medium`}>
      <ToolText>{children}</ToolText>
    </th>
  ),
  td: ({ children }) => (
    <td className={`${CELL} tabular-nums`}>
      <ToolText>{children}</ToolText>
    </td>
  ),
}
