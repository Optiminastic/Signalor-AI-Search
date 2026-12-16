'use client'

import { Segmented } from '@/features/catalyst/components/backlinks/profile/Segmented'
import type { ArticleTemplate } from '@/lib/api/content-studio'

import { ArticlesPanel } from './ArticlesPanel'
import { TemplatesPanel } from './TemplatesPanel'

export type ContentTab = 'articles' | 'templates'

const TABS: { value: ContentTab; label: string }[] = [
  { value: 'articles', label: 'Articles' },
  { value: 'templates', label: 'Templates' },
]

interface ContentHomeProps {
  slug: string | null
  tab: ContentTab
  onTab: (tab: ContentTab) => void
  templates: { list: ArticleTemplate[]; isLoading: boolean; isError: boolean }
  onOpen: (id: number) => void
  onEditTemplate: (template: ArticleTemplate) => void
}

/** The Articles / Templates switch and the chosen list. */
export function ContentHome(props: ContentHomeProps): JSX.Element {
  return (
    <>
      <div className="mb-4">
        <Segmented<ContentTab>
          label="Content view"
          value={props.tab}
          onChange={props.onTab}
          options={TABS}
        />
      </div>
      {props.tab === 'articles' ? (
        <ArticlesPanel slug={props.slug} onOpen={props.onOpen} />
      ) : (
        <TemplatesPanel
          slug={props.slug}
          templates={props.templates.list}
          isLoading={props.templates.isLoading}
          isError={props.templates.isError}
          onEdit={props.onEditTemplate}
        />
      )}
    </>
  )
}
