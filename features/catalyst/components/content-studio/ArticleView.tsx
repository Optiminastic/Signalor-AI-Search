'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { useArticle, useDeleteArticle } from '@/hooks/useContentStudio'
import type { ArticleDetail } from '@/lib/api/content-studio'
import { AlertTriangle, ArrowLeft, Loader2, Trash2 } from '@/lib/icons'

import { ArticleBody } from './ArticleBody'
import { ArticleExtras } from './ArticleExtras'
import { KeywordRow } from './KeywordRow'
import { StatusChip } from './StatusChip'

interface ArticleViewProps {
  slug: string
  id: number
  onBack: () => void
  onOpen: (id: number) => void
}

function Issues({ article }: { article: ArticleDetail }): JSX.Element | null {
  if (article.status === 'failed') {
    return (
      <p className="rounded-lg bg-[#e04a3d]/10 px-3 py-2 text-[13px] text-[#e04a3d]">
        {article.error}
      </p>
    )
  }
  if (article.check_passed !== false || !article.check_issues.length) return null
  return (
    <div className="rounded-lg bg-amber-500/10 px-3 py-2 text-[13px] text-amber-800 dark:text-amber-200">
      <p className="flex items-center gap-1.5 font-semibold">
        <AlertTriangle size={14} /> Review before publishing
      </p>
      <ul className="mt-1 list-disc pl-5">
        {article.check_issues.map(issue => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  )
}

function Writing(): JSX.Element {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 text-center">
      <Loader2 className="h-5 w-5 animate-spin text-[var(--cat-ink-3)]" />
      <p className="text-[13px] text-[var(--cat-ink-2)]">
        Writing your article. This usually takes a minute or two.
      </p>
    </div>
  )
}

/** One article: keyword row, checks, the text and its extras. */
export function ArticleView({ slug, id, onBack, onOpen }: ArticleViewProps): JSX.Element {
  const { data: article, isLoading, isError } = useArticle(slug, id)
  const remove = useDeleteArticle(slug)
  const busy = article?.status === 'queued' || article?.status === 'generating'
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          <ArrowLeft size={14} /> All articles
        </button>
        {article && !busy ? (
          <button
            type="button"
            onClick={() => remove.mutate(article.id, { onSuccess: onBack })}
            className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[#e04a3d]"
          >
            <Trash2 size={14} /> Delete
          </button>
        ) : null}
      </div>
      <DataState isLoading={isLoading} isError={isError} isEmpty={!article}>
        {article ? <Loaded slug={slug} article={article} busy={busy} onOpen={onOpen} /> : null}
      </DataState>
    </div>
  )
}

interface LoadedProps {
  slug: string
  article: ArticleDetail
  busy: boolean
  onOpen: (id: number) => void
}

function Loaded({ slug, article, busy, onOpen }: LoadedProps): JSX.Element {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">
          {article.title || article.topic}
        </h2>
        <StatusChip status={article.status} />
      </div>
      {busy ? (
        <Writing />
      ) : (
        <>
          <KeywordRow
            keyword={article.keyword}
            volume={article.search_volume}
            difficulty={article.keyword_difficulty}
            funnel={article.funnel}
          />
          <Issues article={article} />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <ArticleBody key={article.updated_at} slug={slug} article={article} />
            <ArticleExtras article={article} onOpen={onOpen} />
          </div>
        </>
      )}
    </>
  )
}
