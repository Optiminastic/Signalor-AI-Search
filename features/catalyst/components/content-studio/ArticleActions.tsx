'use client'

import { useState } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useDeleteArticle } from '@/hooks/useContentStudio'
import type { ArticleDetail } from '@/lib/api/content-studio'
import { Send, Trash2 } from '@/lib/icons'

import { EditWithAgent } from './EditWithAgent'
import { PublishDialog } from './PublishDialog'

interface ArticleActionsProps {
  slug: string
  article: ArticleDetail
  onDeleted: () => void
}

/** Delete and Publish, for a finished article. */
export function ArticleActions({
  slug,
  article,
  onDeleted,
}: ArticleActionsProps): JSX.Element | null {
  const [publishing, setPublishing] = useState(false)
  const remove = useDeleteArticle(slug)
  if (article.status !== 'ready' && article.status !== 'published' && article.status !== 'failed')
    return null
  const finished = article.status !== 'failed'
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={remove.isPending}
        onClick={() => remove.mutate(article.id, { onSuccess: onDeleted })}
        className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[#e04a3d]"
      >
        <Trash2 size={14} /> Delete
      </button>
      {finished ? <EditWithAgent articleId={article.id} /> : null}
      {finished ? (
        <PrimaryButton icon={Send} onClick={() => setPublishing(true)}>
          Publish
        </PrimaryButton>
      ) : null}
      {publishing ? (
        <PublishDialog slug={slug} article={article} onClose={() => setPublishing(false)} />
      ) : null}
    </div>
  )
}
