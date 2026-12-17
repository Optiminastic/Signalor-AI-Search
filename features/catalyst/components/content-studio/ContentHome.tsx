'use client'

import { Segmented } from '@/features/catalyst/components/backlinks/profile/Segmented'
import type { ArticleTemplate } from '@/lib/api/content-studio'

import { ArticlesPanel } from './ArticlesPanel'
import { PageEnhancerView } from './enhancer/PageEnhancerView'

export type ContentTab = 'articles' | 'enhancer'

const TABS: { value: ContentTab; label: string }[] = [
  { value: 'articles', label: 'Articles' },
  { value: 'enhancer', label: 'Page enhancer' },
]

interface ContentHomeProps {
  slug: string | null
  tab: ContentTab
  onTab: (tab: ContentTab) => void
  templates: { list: ArticleTemplate[]; isLoading: boolean; isError: boolean }
  onOpen: (id: number) => void
  onEditTemplate: (template: ArticleTemplate) => void
}

function Panel(props: ContentHomeProps): JSX.Element {
  if (props.tab === 'enhancer') return <PageEnhancerView />
  return <ArticlesPanel slug={props.slug} onOpen={props.onOpen} />
}

/** Articles (templates live inside New article) and the Page enhancer. */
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
      <Panel {...props} />
    </>
  )
}
