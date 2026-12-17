'use client'

import { DashHeader } from '@/features/catalyst/components/dash/DashStat'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { Download, Plus, Send } from '@/lib/icons'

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

const GHOST =
  'inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-md border border-[var(--cat-control-border)] ' +
  'px-3 text-[13px] font-semibold text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] disabled:opacity-50'

function NewButton({ tab, disabled, onOpen }: NewButtonProps): JSX.Element {
  const isArticles = tab === 'articles'
  return (
    <div className="flex items-center gap-2">
      {isArticles ? (
        <>
          <button
            type="button"
            className={GHOST}
            disabled={disabled}
            onClick={() => onOpen({ kind: 'publications' })}
          >
            <Send size={15} /> Publications
          </button>
          <button
            type="button"
            className={GHOST}
            disabled={disabled}
            onClick={() => onOpen({ kind: 'export' })}
          >
            <Download size={15} /> Export
          </button>
        </>
      ) : null}
      <PrimaryButton icon={Plus} disabled={disabled} onClick={() => onOpen({ kind: 'article' })}>
        New article
      </PrimaryButton>
    </div>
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
