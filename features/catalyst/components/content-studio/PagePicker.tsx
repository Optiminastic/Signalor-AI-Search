'use client'

import { useState } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { studioErrorMessage } from '@/hooks/useContentStudio'
import { useBrandPages, useStartEnhancement } from '@/hooks/usePageEnhancer'
import { Sparkles } from '@/lib/icons'

import { INPUT } from './settings-patch'

interface PagePickerProps {
  slug: string
  onStarted: (id: number) => void
}

function PageOptions({ id, slug }: { id: string; slug: string }): JSX.Element {
  const pages = useBrandPages(slug)
  return (
    <datalist id={id}>
      {(pages.data ?? []).map(p => (
        <option key={p.url} value={p.url}>
          {p.title || p.path}
        </option>
      ))}
    </datalist>
  )
}

/** Pick one of the brand's pages (or paste its address) and ask for suggestions. */
export function PagePicker({ slug, onStarted }: PagePickerProps): JSX.Element {
  const start = useStartEnhancement(slug)
  const [url, setUrl] = useState('')
  const listId = 'enhancer-pages'
  return (
    <Card className="flex flex-col gap-2 p-4">
      <label htmlFor="enhancer-url" className="text-[13px] font-semibold text-[var(--cat-ink)]">
        Which page should we improve?
      </label>
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">
        We rewrite the parts that would sell better and be easier for AI answers to quote, in your
        brand&apos;s voice. You approve each change before it goes on your site.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id="enhancer-url"
          list={listId}
          className={`${INPUT} min-w-[280px] flex-1`}
          placeholder="Pick a page or paste its address"
          value={url}
          onChange={e => setUrl(e.target.value)}
        />
        <PageOptions id={listId} slug={slug} />
        <PrimaryButton
          icon={Sparkles}
          disabled={!url.trim() || start.isPending}
          onClick={() => start.mutate(url.trim(), { onSuccess: e => onStarted(e.id) })}
        >
          Suggest changes
        </PrimaryButton>
      </div>
      {start.isError ? (
        <p className="text-[12px] text-[#e04a3d]">{studioErrorMessage(start.error)}</p>
      ) : null}
    </Card>
  )
}
