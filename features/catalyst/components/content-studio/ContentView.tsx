'use client'

import { DashHeader } from '@/features/catalyst/components/dash/DashStat'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { Plus } from '@/lib/icons'

import { ArticleView } from './ArticleView'
import { ContentDialogs, type ContentDialog } from './ContentDialogs'
import { ContentHome, type ContentTab } from './ContentHome'
import { useContentPage, type ContentPage } from './useContentPage'

const SUBTITLE =
  "Write articles from your brand's facts, and improve your own pages in your brand's voice."

interface NewButtonProps {
  tab: ContentTab
  disabled: boolean
  onOpen: (dialog: ContentDialog) => void
}

function NewButton({ tab, disabled, onOpen }: NewButtonProps): JSX.Element {
  const isArticles = tab !== 'templates'
  return (
    <PrimaryButton
      icon={Plus}
      disabled={disabled}
      onClick={() =>
        onOpen(isArticles ? { kind: 'article' } : { kind: 'template', template: null })
      }
    >
      {isArticles ? 'New article' : 'New template'}
    </PrimaryButton>
  )
}

function Body({ page }: { page: ContentPage }): JSX.Element {
  if (page.openId && page.slug) {
    return (
      <ArticleView
        slug={page.slug}
        id={page.openId}
        onBack={() => page.open(null)}
        onOpen={page.open}
      />
    )
  }
  const list = {
    list: page.templates?.templates ?? [],
    isLoading: page.templatesLoading,
    isError: page.templatesError,
  }
  return (
    <ContentHome
      slug={page.slug}
      tab={page.tab}
      onTab={page.setTab}
      templates={list}
      onOpen={page.open}
      onEditTemplate={page.editTemplate}
    />
  )
}

/** Content: articles written from a setup, and the saved setups (templates). */
export function ContentView(): JSX.Element {
  const page = useContentPage()
  const { slug, dialog, templates } = page
  const newButton = (
    <NewButton tab={page.tab} disabled={!slug || !templates} onOpen={page.setDialog} />
  )
  return (
    <div className="w-full">
      <DashHeader
        title="Content"
        subtitle={SUBTITLE}
        action={page.openId || page.tab === 'enhancer' ? undefined : newButton}
      />
      <Body page={page} />
      {dialog && slug && templates ? (
        <ContentDialogs
          slug={slug}
          dialog={dialog}
          templates={templates}
          onClose={page.closeDialog}
        />
      ) : null}
    </div>
  )
}
