'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { useState } from 'react'

import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'
import { saveTopicWords } from '@/lib/api/agent-mode-community-replies'
import { Pencil } from '@/lib/icons'
import { queryKeys } from '@/lib/query-keys'

interface TopicWordsProps {
  words: string[]
  /** Threads hidden because they mention none of the words. */
  hidden: number
}

interface TopicEditorProps {
  words: string[]
  onClose: () => void
}

const SMALL_CHIP = `${CONTROL_CHIP} !h-[28px] !px-2.5 !text-[12px]`

function parseWords(text: string): string[] {
  return text
    .split(',')
    .map(w => w.trim())
    .filter(Boolean)
}

function TopicEditor({ words, onClose }: TopicEditorProps): JSX.Element {
  const params = useParams()
  const orgSlug = typeof params?.slug === 'string' ? params.slug : ''
  const queryClient = useQueryClient()
  const [text, setText] = useState(words.join(', '))
  const saving = useMutation({
    mutationFn: (next: string[]) => saveTopicWords(orgSlug, next),
    onSuccess: () => {
      onClose()
      void queryClient.invalidateQueries({ queryKey: queryKeys.agentMode.all(orgSlug) })
    },
  })
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        aria-label="Topic words, separated by commas"
        className="min-w-[260px] flex-1 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] px-2 py-1 text-[12.5px] text-[var(--cat-ink)] outline-none"
      />
      <button
        type="button"
        className={SMALL_CHIP}
        disabled={saving.isPending}
        onClick={() => saving.mutate(parseWords(text))}
      >
        {saving.isPending ? 'Saving…' : 'Save'}
      </button>
      <button type="button" className={SMALL_CHIP} onClick={onClose}>
        Cancel
      </button>
    </div>
  )
}

/** "Showing threads about: …" with an inline editor. Saving reloads the Social pages. */
export function TopicWords({ words, hidden }: TopicWordsProps): JSX.Element {
  const [editing, setEditing] = useState(false)
  if (editing) return <TopicEditor words={words} onClose={() => setEditing(false)} />
  const shown = words.length ? words.join(', ') : 'everything (no topic words set)'
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-[12px] text-[var(--cat-ink-3)]">
      <span>
        Showing threads about: <span className="text-[var(--cat-ink-2)]">{shown}</span>
        {hidden > 0 && ` · ${hidden} off-topic hidden`}
      </span>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="inline-flex items-center gap-1 font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
      >
        <Pencil size={11} /> Edit
      </button>
    </p>
  )
}
