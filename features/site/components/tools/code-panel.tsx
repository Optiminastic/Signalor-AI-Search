import { CopyTextButton } from '@/features/site/components/tools/copy-text-button'

interface CodePanelProps {
  filename: string
  code: string
  /** Extra buttons shown beside Copy, e.g. a download link. */
  actions?: React.ReactNode
}

/** A file shown as plain text with its name and a Copy button. */
export function CodePanel({ filename, code, actions }: CodePanelProps): React.JSX.Element {
  return (
    <div className="ring-border overflow-hidden rounded-xl bg-white shadow-sm ring-1 shadow-black/5">
      <div className="border-border bg-muted/50 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b px-4 py-2">
        <span className="text-muted-foreground font-mono text-xs">{filename}</span>
        <div className="flex items-center gap-2">
          {actions}
          <CopyTextButton text={code} />
        </div>
      </div>
      <pre className="text-foreground max-h-[28rem] overflow-auto px-4 py-3 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap">
        <code>{code}</code>
      </pre>
    </div>
  )
}
