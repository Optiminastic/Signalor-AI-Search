'use client'

import { useState } from 'react'

import { ArrowRight, Download, Globe, Loader2 } from '@/features/site/components/icons'
import { HOME_CARD } from '@/features/site/components/landing/home-styles'
import { CodePanel } from '@/features/site/components/tools/code-panel'
import { Button } from '@/features/site/components/ui/button'
import { cn } from '@/features/site/lib/utils'
import { generateLlmsTxt, type LlmsTxtResult } from '@/services/free-tools.service'

type State =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'done'; data: LlmsTxtResult }
  | { kind: 'error'; message: string }

function download(content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'llms.txt'
  a.click()
  URL.revokeObjectURL(url)
}

function DownloadButton({ content }: { content: string }): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={() => download(content)}
      className="bg-card text-foreground ring-border hover:bg-muted/60 inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold shadow-sm ring-1 shadow-black/5 transition-colors"
    >
      <Download className="h-3.5 w-3.5" aria-hidden />
      Download
    </button>
  )
}

function Result({ data }: { data: LlmsTxtResult }): React.JSX.Element {
  const source = data.usedSitemap ? 'your sitemap' : 'the links on your homepage'
  return (
    <div className="mt-5 space-y-3">
      <p className="text-muted-foreground text-sm">
        Built from {source}:{' '}
        <span className="text-foreground font-semibold tabular-nums">{data.pageCount}</span> pages
        on {data.domain}. Read it through, then publish it at{' '}
        <span className="text-foreground font-mono text-[13px]">{data.domain}/llms.txt</span>.
      </p>
      <CodePanel
        filename="llms.txt"
        code={data.content}
        actions={<DownloadButton content={data.content} />}
      />
    </div>
  )
}

export function LlmsTxtGeneratorInline(): React.JSX.Element {
  const [url, setUrl] = useState('')
  const [state, setState] = useState<State>({ kind: 'idle' })
  const running = state.kind === 'running'

  async function submit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    if (!url.trim()) return
    setState({ kind: 'running' })
    const outcome = await generateLlmsTxt(url)
    setState(
      outcome.ok ? { kind: 'done', data: outcome.data } : { kind: 'error', message: outcome.error },
    )
  }

  return (
    <div className="w-full">
      <form
        onSubmit={submit}
        className="bg-card ring-border focus-within:ring-primary/50 flex w-full items-center gap-2 rounded-md p-1.5 shadow-sm ring-1 shadow-black/5 focus-within:ring-2"
      >
        <Globe className="text-muted-foreground ml-2 h-4 w-4" aria-hidden />
        <label htmlFor="llms-url" className="sr-only">
          Website address
        </label>
        <input
          id="llms-url"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="yourbrand.com"
          value={url}
          onChange={e => setUrl(e.target.value)}
          disabled={running}
          className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent px-2 py-2 text-sm focus:outline-none disabled:opacity-60"
        />
        <Button
          type="submit"
          disabled={!url.trim() || running}
          className="bg-primary-strong shrink-0 rounded-md px-4 text-xs font-semibold text-white hover:brightness-110"
        >
          {running ? (
            <>
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden />
              Generating
            </>
          ) : (
            <>
              Generate llms.txt
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden />
            </>
          )}
        </Button>
      </form>

      <div aria-live="polite">
        {running && (
          <div
            className={cn(HOME_CARD, 'text-foreground mt-5 flex items-center gap-2 p-5 text-sm')}
          >
            <Loader2 className="text-primary-ink h-4 w-4 animate-spin" aria-hidden />
            Reading your sitemap and pages. This takes up to 20 seconds…
          </div>
        )}
        {state.kind === 'error' && (
          <div className="border-destructive/30 bg-destructive/10 text-destructive mt-5 rounded-xl border p-4 text-sm">
            {state.message}
          </div>
        )}
        {state.kind === 'done' && <Result data={state.data} />}
      </div>
    </div>
  )
}
