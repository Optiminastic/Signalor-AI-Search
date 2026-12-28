import { Children, Fragment, type ReactNode } from 'react'

import { splitMentions } from '@/features/catalyst/components/agent-page/tool-mentions'
import { ToolMention } from '@/features/catalyst/components/agent-page/ToolMention'

function withLogos(text: string): ReactNode {
  const parts = splitMentions(text)
  if (!parts.some(part => part.logo)) return text
  return parts.map((part, index) =>
    part.logo ? (
      <ToolMention key={index} name={part.text} logo={part.logo} />
    ) : (
      <Fragment key={index}>{part.text}</Fragment>
    ),
  )
}

interface ToolTextProps {
  children: ReactNode
}

/** Text with a logo beside every product it names. Elements inside it are left as they are. */
export function ToolText({ children }: ToolTextProps): JSX.Element {
  return (
    <>{Children.map(children, child => (typeof child === 'string' ? withLogos(child) : child))}</>
  )
}
