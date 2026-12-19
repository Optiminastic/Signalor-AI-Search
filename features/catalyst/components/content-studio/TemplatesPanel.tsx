'use client'

import { Card } from '@/features/catalyst/components/Card'
import { DataState } from '@/features/catalyst/components/DataState'
import { useDeleteTemplate } from '@/hooks/useContentStudio'
import type { ArticleTemplate } from '@/lib/api/content-studio'
import { Pencil, Trash2 } from '@/lib/icons'

import { LABELS } from './settings-patch'

interface TemplatesPanelProps {
  slug: string | null
  templates: ArticleTemplate[]
  isLoading: boolean
  isError: boolean
  onEdit: (template: ArticleTemplate) => void
}

const ICON_BUTTON =
  'grid h-8 w-8 cursor-pointer place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'

function summary(t: ArticleTemplate): string {
  const c = t.settings.content
  return [LABELS[c.article_type], LABELS[c.length], LABELS[c.tone]].filter(Boolean).join(' · ')
}

interface TemplateCardProps {
  t: ArticleTemplate
  busy: boolean
  onEdit: (template: ArticleTemplate) => void
  onDelete: (id: number) => void
}

function TemplateCard({ t, busy, onEdit, onDelete }: TemplateCardProps): JSX.Element {
  return (
    <Card className="flex-row items-start justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="truncate text-[14px] font-semibold text-[var(--cat-ink)]">{t.name}</p>
        <p className="mt-1 text-[12.5px] text-[var(--cat-ink-3)]">{summary(t)}</p>
      </div>
      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          aria-label={`Edit ${t.name}`}
          className={ICON_BUTTON}
          onClick={() => onEdit(t)}
        >
          <Pencil size={14} />
        </button>
        <button
          type="button"
          aria-label={`Delete ${t.name}`}
          className={ICON_BUTTON}
          disabled={busy}
          onClick={() => onDelete(t.id)}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </Card>
  )
}

/** The brand's saved article setups. */
export function TemplatesPanel(props: TemplatesPanelProps): JSX.Element {
  const remove = useDeleteTemplate(props.slug)
  return (
    <DataState
      isLoading={props.isLoading || !props.slug}
      isError={props.isError}
      isEmpty={!props.templates.length}
      emptyTitle="No templates yet"
      emptyHint="Save a setup you use often, like a long how-to with FAQs and a call to action."
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {props.templates.map(t => (
          <TemplateCard
            key={t.id}
            t={t}
            busy={remove.isPending}
            onEdit={props.onEdit}
            onDelete={id => remove.mutate(id)}
          />
        ))}
      </div>
    </DataState>
  )
}
