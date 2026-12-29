import { X } from '@/lib/icons'

import { PromptVolume } from './prompt-volume'
import type { PromptVolumes } from './use-prompt-volumes'

interface KeywordListProps {
  keywords: string[]
  volumes: PromptVolumes
  onRemove: (keyword: string) => void
}

/** The keywords to track, each with its monthly Google searches. */
export function KeywordList({ keywords, volumes, onRemove }: KeywordListProps): JSX.Element {
  return (
    <ul className="shadow-input overflow-hidden rounded-xl border border-neutral-200 bg-white">
      {keywords.map((keyword, index) => (
        <li
          key={keyword}
          className="flex items-center gap-3 border-t border-neutral-200 px-3 py-2.5 first:border-t-0"
        >
          <span className="w-5 shrink-0 text-right font-mono text-[11px] text-neutral-500">
            {index + 1}
          </span>
          <span className="text-foreground min-w-0 flex-1 text-sm break-words">{keyword}</span>
          <PromptVolume
            row={volumes.byPrompt.get(keyword)}
            market={volumes.market}
            loading={volumes.loading}
          />
          <button
            type="button"
            onClick={() => onRemove(keyword)}
            className="hover:bg-destructive/10 rounded p-1.5 text-neutral-500 transition"
            aria-label={`Remove keyword ${keyword}`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </li>
      ))}
    </ul>
  )
}
