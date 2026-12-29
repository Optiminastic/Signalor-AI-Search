import type { ReactNode } from 'react'

import { Check, CircleCheck, CircleX, X } from '@/features/site/components/icons'
import { TickMeter } from '@/features/site/components/landing/tick-meter'
import { cn } from '@/features/site/lib/utils'

/**
 * Small mock product screens for the /tools index cards. Dummy data, tagged
 * "Example", so each card shows what the tool returns instead of a decoration.
 */

function Frame({ label, children }: { label: string; children: ReactNode }): React.JSX.Element {
  return (
    <div aria-hidden>
      <div className="ring-border rounded-lg bg-white p-3 shadow-xs ring-1">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase">
            {label}
          </span>
          <span className="text-muted-foreground/80 text-[10px]">Example</span>
        </div>
        {children}
      </div>
    </div>
  )
}

function Score({ value, note }: { value: number; note: string }): React.JSX.Element {
  return (
    <div>
      <p className="text-foreground text-2xl font-semibold tabular-nums">
        {value}
        <span className="text-muted-foreground text-sm font-medium">/100</span>
      </p>
      <div className="mt-1.5">
        <TickMeter value={value} />
      </div>
      <p className="text-muted-foreground mt-2 text-[11px]">{note}</p>
    </div>
  )
}

type Tone = 'good' | 'bad'

function Row({
  name,
  status,
  tone,
}: {
  name: string
  status: string
  tone: Tone
}): React.JSX.Element {
  const Icon = tone === 'good' ? CircleCheck : CircleX
  return (
    <li className="flex items-center justify-between gap-2 py-1">
      <span className="text-foreground font-mono text-[11px]">{name}</span>
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-1.5 py-px text-[10px] font-semibold',
          tone === 'good' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive',
        )}
      >
        <Icon className="h-2.5 w-2.5" />
        {status}
      </span>
    </li>
  )
}

function UrlAnalyzerPreview(): React.JSX.Element {
  return (
    <Frame label="GEO score">
      <Score value={82} note="Top fix: add FAQ schema to /pricing" />
    </Frame>
  )
}

function CrawlerPreview(): React.JSX.Element {
  return (
    <Frame label="robots.txt">
      <ul className="divide-border divide-y">
        <Row name="GPTBot" status="Blocked" tone="bad" />
        <Row name="OAI-SearchBot" status="Allowed" tone="good" />
        <Row name="ClaudeBot" status="Allowed" tone="good" />
      </ul>
    </Frame>
  )
}

function LlmsPreview(): React.JSX.Element {
  return (
    <Frame label="llms.txt">
      <pre className="text-foreground font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
        {'# Acme\n> Trail running shoes.\n## Key pages\n- [Pricing](/pricing)'}
      </pre>
    </Frame>
  )
}

function SitemapPreview(): React.JSX.Element {
  const rows: Array<[string, string | null]> = [
    ['/pricing', null],
    ['/products/trail-shoe', null],
    ['/old-sale', 'broken'],
  ]
  return (
    <Frame label="sitemap.xml">
      <ul className="space-y-1">
        {rows.map(([path, problem]) => (
          <li key={path} className="flex items-center gap-2 text-[11px]">
            {problem ? (
              <X className="text-destructive h-3 w-3" />
            ) : (
              <Check className="text-success h-3 w-3" />
            )}
            <span className="text-foreground font-mono">{path}</span>
            {problem && <span className="text-muted-foreground">left out, {problem}</span>}
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function PromptPreview(): React.JSX.Element {
  return (
    <Frame label="Your prompts">
      <pre className="text-foreground font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
        {'DISCOVERY\n- Best running shoe for beginners?\nBRAND\n- Is Acme worth the price?'}
      </pre>
    </Frame>
  )
}

const SHARE = [
  { name: 'You', value: 42 },
  { name: 'Rival A', value: 31 },
  { name: 'Rival B', value: 18 },
]

function CompetitorPreview(): React.JSX.Element {
  return (
    <Frame label="Citation share">
      <ul className="space-y-1.5">
        {SHARE.map(s => (
          <li key={s.name} className="flex items-center gap-2">
            <span className="text-foreground w-12 shrink-0 text-[11px]">{s.name}</span>
            <TickMeter value={s.value * 2} total={18} />
            <span className="text-foreground ml-auto text-[11px] font-semibold tabular-nums">
              {s.value}%
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function SchemaPreview(): React.JSX.Element {
  const items: Array<[string, boolean]> = [
    ['Organization', true],
    ['Product', true],
    ['FAQPage', false],
  ]
  return (
    <Frame label="JSON-LD">
      <ul className="space-y-1">
        {items.map(([type, ok]) => (
          <li key={type} className="flex items-center gap-2 text-[11px]">
            {ok ? (
              <Check className="text-success h-3 w-3" />
            ) : (
              <X className="text-destructive h-3 w-3" />
            )}
            <span className="text-foreground font-mono">{type}</span>
            {!ok && <span className="text-muted-foreground">missing answer</span>}
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function DomainRatingPreview(): React.JSX.Element {
  return (
    <Frame label="Domain rating">
      <Score value={74} note="1,240 referring domains" />
    </Frame>
  )
}

export const TOOL_PREVIEWS: Record<string, () => React.JSX.Element> = {
  '/tools/url-analyzer': UrlAnalyzerPreview,
  '/tools/ai-crawler-checker': CrawlerPreview,
  '/tools/llms-txt-generator': LlmsPreview,
  '/tools/sitemap-generator': SitemapPreview,
  '/tools/ai-prompt-generator': PromptPreview,
  '/tools/competitors-analysis': CompetitorPreview,
  '/tools/schema-validator': SchemaPreview,
  '/tools/domain-rating': DomainRatingPreview,
}
