'use client'

import { Segmented } from '@/features/catalyst/components/backlinks/profile/Segmented'
import type { ArticleTemplate } from '@/lib/api/content-studio'

import { ArticlesPanel } from './ArticlesPanel'
import { EnhancerPanel } from './EnhancerPanel'
import { PublicationsPanel } from './PublicationsPanel'
import { TemplatesPanel } from './TemplatesPanel'

export type ContentTab = 'articles' | 'enhancer' | 'templates' | 'publications'

const TABS: { value: ContentTab; label: string }[] = [
  { value: 'articles', label: 'Articles' },
  { value: 'enhancer', label: 'Page enhancer' },
  { value: 'templates', label: 'Templates' },
  { value: 'publications', label: 'Publications' },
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
  if (props.tab === 'articles') return <ArticlesPanel slug={props.slug} onOpen={props.onOpen} />
  if (props.tab === 'publications') return <PublicationsPanel slug={props.slug} />
  if (props.tab === 'enhancer') return <EnhancerPanel slug={props.slug} />
  return (
    <TemplatesPanel
      slug={props.slug}
      templates={props.templates.list}
      isLoading={props.templates.isLoading}
      isError={props.templates.isError}
      onEdit={props.onEditTemplate}
    />
  )
}

/** The Articles / Templates / Publications switch and the chosen list. */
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
