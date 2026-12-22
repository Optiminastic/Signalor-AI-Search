'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import {
  pageMarkdown,
  formatVolume,
} from '@/features/catalyst/components/content-studio/draft-page'
import { DraftOptions } from '@/features/catalyst/components/content-studio/DraftOptions'
import { DraftPageHeader } from '@/features/catalyst/components/content-studio/DraftPageHeader'
import { DraftStatusBadge } from '@/features/catalyst/components/content-studio/DraftStatusBadge'
import { PageRender } from '@/features/catalyst/components/content-studio/PageRender'
import { WordPressPush } from '@/features/catalyst/components/content-studio/WordPressPush'
import { DataState } from '@/features/catalyst/components/DataState'
import { draftErrorMessage, useDraft, useSaveDraft } from '@/hooks/useContentDrafts'
import type { ContentDraft } from '@/lib/api/content-drafts'
import { AlertTriangle, Check, Copy, Loader2 } from '@/lib/icons'

const CARD =
  'cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5'
const OUTLINE =
  'inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:opacity-50'
const PRIMARY =
  'shadow-nav-selected inline-flex h-8 items-center gap-1.5 rounded-md bg-linear-to-b from-[#e04a3d] to-[#c53f34] px-3 text-[12px] font-medium text-white disabled:opacity-50'

/** What the fact check found: a pass, or each unsupported claim to fix before publishing. */
function CheckNotice({ draft }: { draft: ContentDraft }): JSX.Element {
  if (draft.check_passed) {
    return (
      <p className="flex items-center gap-1.5 rounded-lg bg-[rgba(47,190,126,0.1)] px-3 py-2 text-[12px] text-[#1e8a5c]">
        <Check size={13} />
        Fact-checked against your Brand Profile and site.
      </p>
    )
  }
  return (
    <div className="rounded-lg bg-[rgba(224,160,40,0.12)] px-3 py-2 text-[12px] text-[#8a5a00]">
      <p className="flex items-center gap-1.5 font-medium">
        <AlertTriangle size={13} />
        Check these before publishing:
      </p>
      <ul className="mt-1 list-disc pl-5">
        {draft.check_issues.map(issue => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  )
}

interface EditorState {
  title: string
  setTitle: (v: string) => void
  markdown: string
  setMarkdown: (v: string) => void
  dirty: boolean
  saving: boolean
  onSave: () => void
  onCopy: () => void
}

/** The tracked prompts this page was written to answer, and how many it does. */
function PromptsNotice({ draft }: { draft: ContentDraft }): JSX.Element | null {
  if (draft.prompts.length === 0) return null
  const answered =
    draft.prompts_answered === null
      ? ''
      : ` · answers ${draft.prompts_answered} of ${draft.prompts.length}`
  return (
    <details className="rounded-lg border border-[var(--cat-border-soft)] px-3 py-2 text-[12px] text-[var(--cat-ink-2)]">
      <summary className="cursor-pointer font-medium">
        Written to answer {draft.prompts.length} tracked{' '}
        {draft.prompts.length === 1 ? 'prompt' : 'prompts'}
        {answered}
      </summary>
      <ul className="mt-1 list-disc pl-5">
        {draft.prompts.map(p => (
          <li key={p.text}>
            {p.text}
            {p.volume !== null && (
              <span className="ml-1.5 text-[var(--cat-ink-3)] tabular-nums">
                {formatVolume(p.volume)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </details>
  )
}

function useEditorState(draft: ContentDraft): EditorState {
  const [title, setTitle] = useState(draft.title)
  const [markdown, setMarkdown] = useState(draft.markdown)
  const save = useSaveDraft(draft.id)
  const dirty = title !== draft.title || markdown !== draft.markdown
  const onSave = (): void => {
    save.mutate(
      { title, markdown },
      {
        onSuccess: () => toast.success('Draft saved'),
        onError: err => toast.error(draftErrorMessage(err, 'Could not save the draft.')),
      },
    )
  }
  const onCopy = (): void => {
    void navigator.clipboard
      .writeText(pageMarkdown(draft, title, markdown))
      .then(() => toast.success('Copied the page as Markdown'))
      .catch(() => toast.error('Could not copy. Select the text and copy it instead.'))
  }
  return { title, setTitle, markdown, setMarkdown, dirty, saving: save.isPending, onSave, onCopy }
}

function EditorToolbar({ draft, ed }: { draft: ContentDraft; ed: EditorState }): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DraftStatusBadge status={draft.status} />
      <span className="min-w-0 flex-1 truncate text-[12px] text-[var(--cat-ink-3)]">
        For: {draft.topic}
      </span>
      <button type="button" onClick={ed.onCopy} className={OUTLINE}>
        <Copy size={13} />
        Copy
      </button>
      {ed.dirty || ed.saving ? (
        <button type="button" onClick={ed.onSave} disabled={ed.saving} className={PRIMARY}>
          {ed.saving ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
          Save changes
        </button>
      ) : (
        // The agent saves the draft when it finishes; Save appears once you edit it.
        <span className="inline-flex h-8 items-center gap-1.5 px-1 text-[12px] font-medium text-[var(--cat-ink-3)]">
          <Check size={13} />
          Saved
        </span>
      )}
    </div>
  )
}

const LABEL = 'text-[11px] font-semibold text-[var(--cat-ink-3)]'
const FIELD =
  'rounded-md border border-[var(--cat-border)] bg-transparent text-[var(--cat-ink)] outline-none focus:border-[var(--cat-ink-3)]'

const VIEW_TAB =
  'h-7 rounded-md px-3 text-[12px] font-medium transition-colors aria-pressed:bg-[var(--cat-card)] aria-pressed:text-[var(--cat-ink)] aria-pressed:shadow-sm text-[var(--cat-ink-3)]'

function ViewToggle({
  editing,
  onChange,
}: {
  editing: boolean
  onChange: (editing: boolean) => void
}): JSX.Element {
  return (
    <div className="flex items-center justify-between">
      <span className={LABEL}>Page</span>
      <div className="inline-flex rounded-lg bg-[var(--cat-hover)] p-0.5">
        <button
          type="button"
          aria-pressed={!editing}
          onClick={() => onChange(false)}
          className={VIEW_TAB}
        >
          Preview
        </button>
        <button
          type="button"
          aria-pressed={editing}
          onClick={() => onChange(true)}
          className={VIEW_TAB}
        >
          Edit
        </button>
      </div>
    </div>
  )
}

/** The page as a reader sees it, or its text to edit. Starts on the reader's view. */
function PageBody({ ed }: { ed: EditorState }): JSX.Element {
  const [editing, setEditing] = useState(false)
  return (
    <div className="flex flex-col gap-2">
      <ViewToggle editing={editing} onChange={setEditing} />
      {editing ? (
        <textarea
          aria-label="Page text"
          value={ed.markdown}
          onChange={e => ed.setMarkdown(e.target.value)}
          className={`${FIELD} min-h-[520px] p-4 text-[14px] leading-[1.7]`}
        />
      ) : (
        <div className="rounded-lg border border-[var(--cat-border-soft)] bg-[var(--cat-card)]">
          <PageRender title={ed.title} markdown={ed.markdown} />
        </div>
      )}
      {editing && (
        <p className="text-[11px] text-[var(--cat-ink-3)]">
          “## ” starts a section heading, “- ” a bullet. Switch to Preview to see the page.
        </p>
      )}
    </div>
  )
}

function ReadyEditor({ draft }: { draft: ContentDraft }): JSX.Element {
  const ed = useEditorState(draft)
  return (
    <div className={`${CARD} flex flex-col gap-3`}>
      <EditorToolbar draft={draft} ed={ed} />
      <DraftPageHeader draft={draft} />
      <CheckNotice draft={draft} />
      <PromptsNotice draft={draft} />
      <label className={LABEL} htmlFor="draft-title">
        Title
      </label>
      <input
        id="draft-title"
        value={ed.title}
        onChange={e => ed.setTitle(e.target.value)}
        maxLength={300}
        className={`${FIELD} h-9 px-3 text-[14px] font-semibold`}
      />
      <PageBody ed={ed} />
      <WordPressPush draft={draft} dirty={ed.dirty} />
      <DraftOptions draft={draft} dirty={ed.dirty} />
    </div>
  )
}

function Writing({ draft }: { draft: ContentDraft }): JSX.Element {
  return (
    <div className={`${CARD} grid min-h-[320px] place-items-center text-center`}>
      <div>
        <Loader2 size={20} className="mx-auto animate-spin text-[var(--cat-ink-3)]" />
        <p className="mt-3 text-[13px] font-medium text-[var(--cat-ink)]">
          The agent is writing this page
        </p>
        <p className="mt-1 text-[12px] text-[var(--cat-ink-3)]">
          {draft.topic}. This usually takes about a minute; you can leave and come back.
        </p>
      </div>
    </div>
  )
}

export function DraftEditor({ id }: { id: number }): JSX.Element {
  const { draft, isLoading, isError } = useDraft(id)
  return (
    <DataState
      isLoading={isLoading}
      isError={isError}
      isEmpty={!draft}
      emptyTitle="Draft not found"
    >
      {draft?.status === 'generating' && <Writing draft={draft} />}
      {draft?.status === 'failed' && (
        <div className={`${CARD} text-[13px] text-[#c53f34]`}>
          {draft.error || 'Writing this draft failed.'} Start it again from its content gap or
          action to retry.
        </div>
      )}
      {(draft?.status === 'ready' || draft?.status === 'published') && (
        <ReadyEditor key={draft.updated_at} draft={draft} />
      )}
    </DataState>
  )
}
