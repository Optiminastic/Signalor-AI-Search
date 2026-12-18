'use client'

import { useState } from 'react'

import { ArrowRight, FileText, Globe, Loader2 } from '@/features/site/components/icons'
import { HOME_CARD } from '@/features/site/components/landing/home-styles'
import { CrawlerResults } from '@/features/site/components/tools/ai-crawler-results'
import { Button } from '@/features/site/components/ui/button'
import { cn } from '@/features/site/lib/utils'
import {
  checkAiCrawlers,
  type CrawlerCheckInput,
  type CrawlerCheckResult,
} from '@/services/free-tools.service'

type Mode = 'url' | 'paste'

type State =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'done'; data: CrawlerCheckResult }
  | { kind: 'error'; message: string }

const SUBMIT_CLASS =
  'bg-primary-strong shrink-0 rounded-md px-4 text-xs font-semibold text-white hover:brightness-110'

interface ModeTabsProps {
  mode: Mode
  onChange: (mode: Mode) => void
}

function ModeTabs({ mode, onChange }: ModeTabsProps): React.JSX.Element {
  const tabs: Array<{ id: Mode; label: string }> = [
    { id: 'url', label: 'Check a website' },
    { id: 'paste', label: 'Paste robots.txt' },
  ]
  return (
    <div role="tablist" aria-label="How to check" className="mb-3 flex gap-1">
      {tabs.map(tab => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={mode === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors',
            mode === tab.id
              ? 'bg-card text-foreground ring-border shadow-sm ring-1 shadow-black/5'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

function SubmitLabel({ running }: { running: boolean }): React.JSX.Element {
  return running ? (
    <>
      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden />
      Checking
    </>
  ) : (
    <>
      Check
      <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden />
    </>
  )
}

export function AiCrawlerCheckInline(): React.JSX.Element {
  const [mode, setMode] = useState<Mode>('url')
  const [url, setUrl] = useState('')
  const [robots, setRobots] = useState('')
  const [state, setState] = useState<State>({ kind: 'idle' })
  const running = state.kind === 'running'
  const value = mode === 'url' ? url : robots

  async function submit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    if (!value.trim()) return
    setState({ kind: 'running' })
    const input: CrawlerCheckInput = mode === 'url' ? { url } : { robots }
    const outcome = await checkAiCrawlers(input)
    setState(
      outcome.ok ? { kind: 'done', data: outcome.data } : { kind: 'error', message: outcome.error },
    )
  }

  return (
    <div className="w-full">
      <ModeTabs mode={mode} onChange={setMode} />
      <form onSubmit={submit}>
        {mode === 'url' ? (
          <div className="bg-card ring-border focus-within:ring-primary/50 flex w-full items-center gap-2 rounded-md p-1.5 shadow-sm ring-1 shadow-black/5 focus-within:ring-2">
            <Globe className="text-muted-foreground ml-2 h-4 w-4" aria-hidden />
            <label htmlFor="crawler-url" className="sr-only">
              Website address
            </label>
            <input
              id="crawler-url"
              type="text"
              inputMode="url"
              autoComplete="url"
              placeholder="yourbrand.com"
              value={url}
              onChange={e => setUrl(e.target.value)}
              disabled={running}
              className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent px-2 py-2 text-sm focus:outline-none disabled:opacity-60"
            />
            <Button type="submit" disabled={!url.trim() || running} className={SUBMIT_CLASS}>
              <SubmitLabel running={running} />
            </Button>
          </div>
        ) : (
          <div className="bg-card ring-border focus-within:ring-primary/50 rounded-md p-1.5 shadow-sm ring-1 shadow-black/5 focus-within:ring-2">
            <label htmlFor="crawler-robots" className="sr-only">
              robots.txt contents
            </label>
            <textarea
              id="crawler-robots"
              rows={7}
              spellCheck={false}
              placeholder={'User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /'}
              value={robots}
              onChange={e => setRobots(e.target.value)}
              disabled={running}
              className="text-foreground placeholder:text-muted-foreground block w-full resize-y bg-transparent px-2 py-2 font-mono text-[13px] leading-relaxed focus:outline-none disabled:opacity-60"
            />
            <div className="flex items-center justify-between gap-3 px-2 pb-0.5">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                <FileText className="h-3.5 w-3.5" aria-hidden />
                Nothing is saved.
              </span>
              <Button type="submit" disabled={!robots.trim() || running} className={SUBMIT_CLASS}>
                <SubmitLabel running={running} />
              </Button>
            </div>
          </div>
        )}
      </form>

      <div aria-live="polite">
        {running && (
          <div
            className={cn(HOME_CARD, 'text-foreground mt-5 flex items-center gap-2 p-5 text-sm')}
          >
            <Loader2 className="text-primary-ink h-4 w-4 animate-spin" aria-hidden />
            Reading robots.txt and checking 12 bots…
          </div>
        )}
        {state.kind === 'error' && (
          <div className="border-destructive/30 bg-destructive/10 text-destructive mt-5 rounded-xl border p-4 text-sm">
            {state.message}
          </div>
        )}
        {state.kind === 'done' && (
          <CrawlerResults data={state.data} onReset={() => setState({ kind: 'idle' })} />
        )}
      </div>
    </div>
  )
}
