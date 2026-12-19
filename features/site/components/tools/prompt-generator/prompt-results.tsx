import { CopyTextButton } from '@/features/site/components/tools/copy-text-button'
import type { PromptGroup } from '@/features/site/lib/prompt-generator'
import { formatPromptSet } from '@/features/site/lib/prompt-generator'
import { cn } from '@/features/site/lib/utils'

interface PromptResultsProps {
  groups: PromptGroup[]
  /** True while showing the built-in example, before the visitor generates their own. */
  example: boolean
}

/** The generated set, grouped by type, with one Copy button for all of it. */
export function PromptResults({ groups, example }: PromptResultsProps): React.JSX.Element {
  const total = groups.reduce((sum, group) => sum + group.prompts.length, 0)
  return (
    <div className="flex h-full flex-col">
      <div className="border-border flex items-center justify-between gap-3 border-b px-5 py-3">
        <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
          {example ? 'Example' : `Your prompts · ${total}`}
        </p>
        {!example && <CopyTextButton text={formatPromptSet(groups)} label="Copy all" />}
      </div>
      <div className={cn('flex-1 space-y-5 px-5 py-5', example && 'opacity-60')}>
        {groups.map(group => (
          <section key={group.type} aria-label={group.label}>
            <p className="text-primary-ink text-[11px] font-semibold tracking-[0.14em] uppercase">
              {group.label}
            </p>
            <ul className="mt-2 space-y-1.5">
              {group.prompts.map(prompt => (
                <li key={prompt} className="text-foreground flex gap-2 text-[13.5px] leading-snug">
                  <span
                    className="bg-primary/60 mt-[7px] h-1 w-1 shrink-0 rounded-full"
                    aria-hidden
                  />
                  {prompt}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="text-muted-foreground border-border border-t px-5 py-3 text-[12px] leading-relaxed">
        {example
          ? 'Fill in the form to build your own set.'
          : 'Suggestions built from what you entered. Edit them to match how your customers speak.'}
      </p>
    </div>
  )
}
