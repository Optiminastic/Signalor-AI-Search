'use client'

import { Card } from '@/features/catalyst/components/Card'
import type { ArticleDetail } from '@/lib/api/content-studio'
import { Download } from '@/lib/icons'

import { articlePage, downloadArticle } from './article-download'
import { PublicationRow } from './PublicationRow'

interface ArticleOutputsProps {
  slug: string
  article: ArticleDetail
}

const BUTTON =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--cat-control-border)] px-2.5 ' +
  'text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]'

function DownloadCard({ article }: { article: ArticleDetail }): JSX.Element {
  const title = article.title || article.topic
  return (
    <Card className="p-4">
      <h3 className="mb-1 text-[13px] font-semibold text-[var(--cat-ink)]">Download</h3>
      <p className="mb-2 text-[12px] text-[var(--cat-ink-3)]">
        For Squarespace and other sites: paste or upload.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className={BUTTON}
          onClick={() => downloadArticle(title, 'md', article.markdown)}
        >
          <Download size={13} /> Markdown
        </button>
        <button
          type="button"
          className={BUTTON}
          onClick={() =>
            downloadArticle(
              title,
              'html',
              articlePage(title, article.meta_description, article.markdown),
            )
          }
        >
          <Download size={13} /> HTML
        </button>
      </div>
    </Card>
  )
}

/** Where the article has been sent, and downloads for any other site. */
export function ArticleOutputs({ slug, article }: ArticleOutputsProps): JSX.Element {
  return (
    <>
      {article.publications.length ? (
        <Card className="p-4">
          <h3 className="mb-1 text-[13px] font-semibold text-[var(--cat-ink)]">Published to</h3>
          {article.publications.map(p => (
            <PublicationRow key={p.id} slug={slug} publication={p} />
          ))}
        </Card>
      ) : null}
      <DownloadCard article={article} />
    </>
  )
}
