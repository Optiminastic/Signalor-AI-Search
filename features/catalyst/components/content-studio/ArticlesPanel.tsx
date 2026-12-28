'use client'

import { Card } from '@/features/catalyst/components/Card'
import { DataState } from '@/features/catalyst/components/DataState'
import { ArticlesSkeleton } from '@/features/catalyst/components/skeletons/ArticlesSkeleton'
import { useArticles } from '@/hooks/useContentStudio'
import { LANGUAGES, type ArticleSummary } from '@/lib/api/content-studio'

import { StatusChip } from './StatusChip'

interface ArticlesPanelProps {
  slug: string | null
  onOpen: (id: number) => void
}

const HEAD =
  'px-3 py-2 text-left text-[11px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase'
const CELL = 'px-3 py-3 text-[13px] text-[var(--cat-ink-2)] tabular-nums'

interface RowProps {
  article: ArticleSummary
  onOpen: (id: number) => void
}

function Row({ article, onOpen }: RowProps): JSX.Element {
  return (
    <tr
      onClick={() => onOpen(article.id)}
      className="cursor-pointer border-b border-[var(--cat-border)] last:border-b-0 hover:bg-[var(--cat-hover)]"
    >
      <td className="px-3 py-3 align-top">
        <button
          type="button"
          className="line-clamp-2 block w-[320px] max-w-full cursor-pointer text-left text-[13px] font-semibold text-[var(--cat-ink)]"
          title={article.title || article.topic}
        >
          {article.title || article.topic}
        </button>
        {article.translation_of ? (
          <span className="block text-[12px] text-[var(--cat-ink-3)]">Translation</span>
        ) : null}
      </td>
      <td className={`${CELL} align-top`}>
        <span className="line-clamp-2 block w-[260px] max-w-full" title={article.keyword}>
          {article.keyword || '—'}
        </span>
      </td>
      <td className={CELL}>
        {article.search_volume === null ? '—' : article.search_volume.toLocaleString()}
      </td>
      <td className={CELL}>
        {article.keyword_difficulty === null ? '—' : article.keyword_difficulty}
      </td>
      <td className={CELL}>{LANGUAGES[article.language] ?? article.language}</td>
      <td className="px-3 py-3">
        <StatusChip status={article.status} />
      </td>
    </tr>
  )
}

/** Every article written from a setup, newest first. */
export function ArticlesPanel({ slug, onOpen }: ArticlesPanelProps): JSX.Element {
  const { data = [], isLoading, isError } = useArticles(slug)
  return (
    <DataState
      isLoading={isLoading || !slug}
      skeleton={<ArticlesSkeleton />}
      isError={isError}
      isEmpty={!data.length}
      emptyTitle="No articles yet"
      emptyHint="Click New article, pick a topic and a setup, and the writer drafts it from your brand facts."
    >
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-[var(--cat-border)]">
            <tr>
              {['Article', 'Keyword', 'Searches', 'Difficulty', 'Language', 'Status'].map(h => (
                <th key={h} className={HEAD}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(a => (
              <Row key={a.id} article={a} onOpen={onOpen} />
            ))}
          </tbody>
        </table>
      </Card>
    </DataState>
  )
}
