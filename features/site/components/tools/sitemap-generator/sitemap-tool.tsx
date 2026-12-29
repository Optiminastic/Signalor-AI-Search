'use client'

import { ArrowRight, Globe, Loader2 } from '@/features/site/components/icons'
import { Button } from '@/features/site/components/ui/button'

import { CrawlProgressCard } from './crawl-progress'
import { SitemapResults } from './sitemap-results'
import { useSitemapGenerator } from './use-sitemap-generator'

interface AddressFormProps {
  running: boolean
  onSubmit: (url: string) => void
}

function AddressForm({ running, onSubmit }: AddressFormProps): React.JSX.Element {
  // Read on submit, so an address typed before the page is ready still counts.
  function submit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    const url = new FormData(e.currentTarget).get('url')
    if (typeof url === 'string' && url.trim()) onSubmit(url)
  }

  return (
    <form
      onSubmit={submit}
      className="bg-card ring-border focus-within:ring-primary/50 flex w-full items-center gap-2 rounded-md p-1.5 shadow-sm ring-1 shadow-black/5 focus-within:ring-2"
    >
      <Globe className="text-muted-foreground ml-2 h-4 w-4 shrink-0" aria-hidden />
      <label htmlFor="sitemap-url" className="sr-only">
        Website address
      </label>
      <input
        id="sitemap-url"
        type="text"
        inputMode="url"
        autoComplete="url"
        placeholder="yourbrand.com"
        name="url"
        required
        readOnly={running}
        className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent px-2 py-2 text-sm read-only:opacity-60 focus:outline-none"
      />
      <Button
        type="submit"
        disabled={running}
        className="bg-primary-strong shrink-0 rounded-md px-4 text-xs font-semibold text-white hover:brightness-110"
      >
        {running ? 'Generating' : 'Generate sitemap'}
        {running ? (
          <Loader2 className="ml-1.5 h-3.5 w-3.5 animate-spin" aria-hidden />
        ) : (
          <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden />
        )}
      </Button>
    </form>
  )
}

interface SitemapToolProps {
  /** The example shown until the visitor runs their own site. */
  children: React.ReactNode
}

/** The address box, then the example, the live progress or the visitor's result. */
export function SitemapTool({ children }: SitemapToolProps): React.JSX.Element {
  const { state, run, stop } = useSitemapGenerator()
  return (
    <div className="relative">
      <div className="mx-auto mt-8 max-w-xl">
        <AddressForm running={state.kind === 'running'} onSubmit={url => void run(url)} />
        {state.kind === 'error' && (
          <div
            role="alert"
            className="border-destructive/30 bg-destructive/10 text-destructive mt-5 rounded-xl border p-4 text-sm"
          >
            {state.message}
          </div>
        )}
      </div>
      <div className="mx-auto mt-14 max-w-5xl">
        {state.kind === 'running' && <CrawlProgressCard progress={state.progress} onStop={stop} />}
        {state.kind === 'done' && <SitemapResults data={state.data} />}
        {(state.kind === 'idle' || state.kind === 'error') && children}
      </div>
    </div>
  )
}
