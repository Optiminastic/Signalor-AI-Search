'use client'

import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useActiveProject } from '@/hooks/useActiveProject'
import { draftLlmsTxt, type LlmsTxtDraft } from '@/lib/api/llms-txt'
import { AlertTriangle, CheckCircle2, Copy, Download, Loader2, Sparkles } from '@/lib/icons'

const SMALL =
  'inline-flex h-7 items-center gap-1 rounded-md border border-[var(--cat-border)] px-2 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)]'

function download(content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'llms.txt'
  a.click()
  URL.revokeObjectURL(url)
}

function CheckNote({ draft }: { draft: LlmsTxtDraft }): JSX.Element {
  if (draft.check_passed) {
    return (
      <p className="flex items-center gap-1.5 text-[11px] text-[#2f9e5b]">
        <CheckCircle2 size={12} /> Fact-checked against the brand’s facts
      </p>
    )
  }
  return (
    <div className="rounded-md bg-[#fdf3e1] px-2 py-1.5 text-[11px] text-[#8a5a00]">
      <p className="flex items-center gap-1 font-medium">
        <AlertTriangle size={12} /> Check these before publishing:
      </p>
      <ul className="mt-1 list-disc pl-4">
        {draft.check_issues.map(issue => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  )
}

function DraftResult({ draft }: { draft: LlmsTxtDraft }): JSX.Element {
  const copy = (): void =>
    void navigator.clipboard
      .writeText(draft.content)
      .then(() => toast.success('Copied llms.txt'))
      .catch(() => toast.error('Could not copy'))
  return (
    <div className="flex flex-col gap-2">
      <CheckNote draft={draft} />
      <pre className="max-h-[320px] overflow-auto rounded-md border border-[var(--cat-border-soft)] bg-[var(--cat-canvas)] p-2 text-[11px] leading-relaxed whitespace-pre-wrap text-[var(--cat-ink)]">
        {draft.content}
      </pre>
      <div className="flex gap-2">
        <button type="button" onClick={copy} className={SMALL}>
          <Copy size={12} /> Copy
        </button>
        <button type="button" onClick={() => download(draft.content)} className={SMALL}>
          <Download size={12} /> Download
        </button>
      </div>
      <p className="text-[11px] text-[var(--cat-ink-3)]">
        Publish it at yourdomain/llms.txt. Nothing is changed on your site from here.
      </p>
    </div>
  )
}

function buttonLabel(pending: boolean, hasDraft: boolean): string {
  if (pending) return 'Writing…'
  return hasDraft ? 'Draft again' : 'Draft with agent'
}

/** The agent drafts an llms.txt from the brand's own pages and facts, for review. */
export function LlmsTxtDrafter({ slug }: { slug: string }): JSX.Element {
  const { email } = useActiveProject()
  const draft = useMutation({
    mutationFn: () => draftLlmsTxt(slug, email as string),
    onError: (err: Error) => toast.error(err.message || 'Could not draft llms.txt.'),
  })
  return (
    <section className="flex flex-col gap-2 border-b border-[var(--cat-border-soft)] px-3 py-3">
      <div>
        <h3 className="text-[12px] font-semibold text-[var(--cat-ink)]">llms.txt</h3>
        <p className="text-[11px] text-[var(--cat-ink-3)]">
          A plain-language guide to the brand for AI models, written from your own pages.
        </p>
      </div>
      <button
        type="button"
        onClick={() => draft.mutate()}
        disabled={!email || draft.isPending}
        className="inline-flex h-8 w-fit items-center gap-1.5 rounded-md bg-[#e04a3d] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#c53f34] disabled:opacity-60"
      >
        {draft.isPending ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
        {buttonLabel(draft.isPending, Boolean(draft.data))}
      </button>
      {draft.data && <DraftResult draft={draft.data} />}
    </section>
  )
}
