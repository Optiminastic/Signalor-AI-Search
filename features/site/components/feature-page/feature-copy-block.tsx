import { CopyTextButton } from '@/features/site/components/tools/copy-text-button'
import { ToolSection } from '@/features/site/components/tools/tool-section'
import type { CopyBlock } from '@/features/site/lib/feature-pages/types'

interface FeatureCopyBlockProps {
  block: CopyBlock
}

/** A copy-ready template (prompts, email, schema, fact sheet) with a Copy button. */
export function FeatureCopyBlock({ block }: FeatureCopyBlockProps): React.JSX.Element {
  return (
    <ToolSection id={block.id} eyebrow={block.eyebrow} title={block.title} intro={block.intro}>
      <div className="ring-border overflow-hidden rounded-xl bg-white ring-1">
        <div className="border-border bg-muted/40 flex items-center justify-between gap-3 border-b px-4 py-2.5">
          <p className="text-muted-foreground text-[12px] font-semibold">Copy-ready example</p>
          <CopyTextButton text={block.text} />
        </div>
        <pre className="text-foreground overflow-x-auto px-4 py-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap">
          {block.text}
        </pre>
      </div>
      {block.note && (
        <p className="text-muted-foreground mt-4 max-w-3xl text-sm leading-relaxed">{block.note}</p>
      )}
    </ToolSection>
  )
}
