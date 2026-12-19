'use client'

import { useState } from 'react'

import { Segmented } from '@/features/catalyst/components/backlinks/profile/Segmented'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { studioErrorMessage, useSaveArticle } from '@/hooks/useContentStudio'
import type { ArticleDetail } from '@/lib/api/content-studio'
import { Check, Copy } from '@/lib/icons'

import { articleHtml } from './article-html'
import { TEXTAREA } from './settings-patch'

type Mode = 'preview' | 'edit'

const MODES: { value: Mode; label: string }[] = [
  { value: 'preview', label: 'Preview' },
  { value: 'edit', label: 'Edit' },
]

interface ArticleBodyProps {
  slug: string
  article: ArticleDetail
}

function CopyButton({ text }: { text: string }): JSX.Element {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true))}
      className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-md border border-[var(--cat-control-border)] px-3 text-[13px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)]"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy Markdown'}
    </button>
  )
}

function Text({
  mode,
  text,
  onText,
}: {
  mode: Mode
  text: string
  onText: (t: string) => void
}): JSX.Element {
  if (mode === 'edit') {
    return (
      <textarea
        aria-label="Article Markdown"
        className={`${TEXTAREA} min-h-[520px] font-mono text-[12.5px]`}
        value={text}
        onChange={e => onText(e.target.value)}
      />
    )
  }
  return (
    <article
      className="cat-article max-w-[760px] text-[15px] leading-[1.75] text-[var(--cat-ink)]"
      dangerouslySetInnerHTML={{ __html: articleHtml(text) }}
    />
  )
}

/** The article as readers will see it, or its Markdown to edit and save. */
export function ArticleBody({ slug, article }: ArticleBodyProps): JSX.Element {
  const [mode, setMode] = useState<Mode>('preview')
  const [text, setText] = useState(article.markdown)
  const save = useSaveArticle(slug, article.id)
  const changed = text !== article.markdown
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented<Mode> label="Article view" value={mode} onChange={setMode} options={MODES} />
        <div className="flex items-center gap-2">
          <CopyButton text={text} />
          {mode === 'edit' ? (
            <PrimaryButton
              disabled={!changed || save.isPending}
              onClick={() => save.mutate({ markdown: text })}
            >
              {changed ? 'Save changes' : 'Saved'}
            </PrimaryButton>
          ) : null}
        </div>
      </div>
      {save.isError ? (
        <p className="text-[13px] text-[#e04a3d]">{studioErrorMessage(save.error)}</p>
      ) : null}
      <Text mode={mode} text={text} onText={setText} />
    </div>
  )
}
