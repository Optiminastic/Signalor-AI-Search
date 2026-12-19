import type { ReactNode } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { LANGUAGES, type ArticleDetail } from '@/lib/api/content-studio'

import { ArticleOutputs } from './ArticleOutputs'
import { StatusChip } from './StatusChip'

interface ArticleExtrasProps {
  slug: string
  article: ArticleDetail
  onOpen: (id: number) => void
}

function Box({ title, children }: { title: string; children: ReactNode }): JSX.Element {
  return (
    <Card className="p-4">
      <h3 className="mb-2 text-[13px] font-semibold text-[var(--cat-ink)]">{title}</h3>
      {children}
    </Card>
  )
}

function Briefs({ article }: { article: ArticleDetail }): JSX.Element | null {
  const briefs = article.extras.image_briefs ?? []
  if (!briefs.length) return null
  return (
    <Box title="Image briefs">
      <ol className="flex flex-col gap-3">
        {briefs.map((b, i) => (
          <li key={i} className="text-[12.5px] text-[var(--cat-ink-2)]">
            <span className="font-semibold text-[var(--cat-ink)]">{b.placement || 'Image'}</span>
            <span className="block">Alt text: {b.alt_text}</span>
            <span className="block text-[var(--cat-ink-3)]">Prompt: {b.prompt}</span>
          </li>
        ))}
      </ol>
    </Box>
  )
}

function Translations({ article, onOpen }: Omit<ArticleExtrasProps, 'slug'>): JSX.Element | null {
  if (!article.translations.length) return null
  return (
    <Box title="Translations">
      <ul className="flex flex-col gap-2">
        {article.translations.map(t => (
          <li key={t.id} className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpen(t.id)}
              className="cursor-pointer text-[13px] font-medium text-[var(--cat-ink)] hover:underline"
            >
              {LANGUAGES[t.language] ?? t.language}
            </button>
            <StatusChip status={t.status} />
          </li>
        ))}
      </ul>
    </Box>
  )
}

/** Side column: meta description, image briefs, video and translations. */
export function ArticleExtras({ slug, article, onOpen }: ArticleExtrasProps): JSX.Element {
  const words = article.extras.word_count
  const video = article.extras.video
  return (
    <div className="flex flex-col gap-3">
      <ArticleOutputs slug={slug} article={article} />
      <Box title="Meta description">
        <p className="text-[13px] text-[var(--cat-ink-2)]">{article.meta_description || '—'}</p>
        {words ? (
          <p className="mt-2 text-[12px] text-[var(--cat-ink-3)]">{words.toLocaleString()} words</p>
        ) : null}
      </Box>
      <Briefs article={article} />
      {video ? (
        <Box title="Video">
          <p className="text-[13px] text-[var(--cat-ink-2)]">{video.title}</p>
          <p className="text-[12px] text-[var(--cat-ink-3)]">{video.channel}</p>
        </Box>
      ) : null}
      <Translations article={article} onOpen={onOpen} />
    </div>
  )
}
