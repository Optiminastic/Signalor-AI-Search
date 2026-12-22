'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { useEnhancement } from '@/hooks/usePageEnhancer'
import type { Enhancement } from '@/lib/api/page-enhancer'
import { AlertTriangle, ArrowLeft, ExternalLink, Loader2 } from '@/lib/icons'

import { latestEdit } from './edit-labels'
import { SuggestionCard } from './SuggestionCard'

interface EnhancementViewProps {
  slug: string
  id: number
  onBack: () => void
}

function Working(): JSX.Element {
  return (
    <div className="flex items-center gap-2 py-10 text-[13px] text-[var(--cat-ink-2)]">
      <Loader2 size={16} className="animate-spin" /> Reading the page and writing suggestions for
      your brand…
    </div>
  )
}

function Issues({ issues }: { issues: string[] }): JSX.Element {
  return (
    <div className="flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-[12.5px] text-amber-800 dark:text-amber-200">
      <AlertTriangle size={15} className="mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold">
          The fact check flagged something. Edit the text before applying it.
        </p>
        <ul className="mt-1 list-disc pl-4">
          {issues.map(i => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Suggestions({ slug, data }: { slug: string; data: Enhancement }): JSX.Element {
  if (data.status === 'working') return <Working />
  if (data.status === 'failed')
    return <p className="py-6 text-[13px] text-[#e04a3d]">{data.error}</p>
  if (!data.suggestions.length) {
    return (
      <p className="py-6 text-[13px] text-[var(--cat-ink-2)]">
        This page already reads well. Nothing to change.
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-3">
      {data.check_issues.length ? <Issues issues={data.check_issues} /> : null}
      {data.suggestions.map(s => (
        <SuggestionCard
          key={s.id}
          slug={slug}
          enhancementId={data.id}
          suggestion={s}
          edit={latestEdit(data.edits, s.id)}
        />
      ))}
    </div>
  )
}

/** One page's suggestions, each applied to the live page on its own. */
export function EnhancementView({ slug, id, onBack }: EnhancementViewProps): JSX.Element {
  const { data, isLoading, isError } = useEnhancement(slug, id)
  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
      >
        <ArrowLeft size={14} /> All pages
      </button>
      <DataState isLoading={isLoading} isError={isError}>
        {data ? (
          <>
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">
                {data.title || data.url}
              </h2>
              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12.5px] text-[var(--cat-ink-3)] hover:underline"
              >
                {data.url} <ExternalLink size={12} />
              </a>
            </div>
            <Suggestions slug={slug} data={data} />
          </>
        ) : null}
      </DataState>
    </div>
  )
}
