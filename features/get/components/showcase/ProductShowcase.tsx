'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Eye, ListChecks, MessageSquareText, Sparkles } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { useTour } from '../../hooks/useTour'

import { AgentView } from './AgentView'
import { ApprovalsView } from './ApprovalsView'
import { AppWindow } from './AppWindow'
import { DashPageHeader } from './dashboard/DashPageHeader'
import { PromptsView } from './PromptsView'
import { SHOWCASE_TABS, type ShowcaseTab, type ShowcaseTabId } from './showcase-data'
import { VisibilityView } from './VisibilityView'

const VIEWS: Record<ShowcaseTabId, () => JSX.Element> = {
  visibility: VisibilityView,
  agent: AgentView,
  prompts: PromptsView,
  approvals: ApprovalsView,
}

const TAB_ICONS = {
  visibility: Eye,
  agent: Sparkles,
  prompts: MessageSquareText,
  approvals: ListChecks,
} as const

const TAB_IDS: readonly [ShowcaseTabId, ...ShowcaseTabId[]] = [
  SHOWCASE_TABS[0].id,
  ...SHOWCASE_TABS.slice(1).map(tab => tab.id),
]

/** The window stands on a soft wash of the brand colour that rises from the hero's lower edge. */
const STAGE =
  'border-primary/15 w-full rounded-3xl border bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--primary)_6%,transparent),color-mix(in_oklab,var(--primary)_24%,transparent))] p-2 sm:p-5 lg:p-8'

interface ShowcaseTriggerProps {
  tab: ShowcaseTab
  /** The tab's fill runs while true; when it is full the next tab opens. */
  filling: boolean
  running: boolean
  onFilled: () => void
}

function ShowcaseTrigger({ tab, filling, running, onFilled }: ShowcaseTriggerProps): JSX.Element {
  const Icon = TAB_ICONS[tab.id]
  return (
    <TabsTrigger
      value={tab.id}
      className="data-active:bg-card data-active:text-foreground text-muted-foreground hover:text-foreground data-active:ring-border relative h-9 flex-none overflow-hidden rounded-md px-3.5 text-[13.5px] font-medium whitespace-nowrap transition-colors data-active:shadow-sm data-active:ring-1"
    >
      {filling && (
        <span
          aria-hidden
          onAnimationEnd={onFilled}
          className={cn(
            'animate-showcase-fill bg-foreground/[0.06] absolute inset-0 origin-left motion-reduce:hidden',
            !running && '[animation-play-state:paused]',
          )}
        />
      )}
      <span className="relative flex items-center gap-1.5">
        <Icon size={16} />
        {tab.label}
      </span>
    </TabsTrigger>
  )
}

/** A simpler page, set in the dashboard's page header and card. */
function SimplePage({ tab }: { tab: ShowcaseTab }): JSX.Element {
  const View = VIEWS[tab.id]
  return (
    <div className="flex h-full flex-col gap-4">
      <DashPageHeader title={tab.page} text={tab.text} />
      <div className="bg-card text-foreground min-h-0 flex-1 rounded-2xl border border-[var(--cat-card-border)] p-5 font-sans">
        <View />
      </div>
    </div>
  )
}

/** Tabs drawn as the dashboard's own page; the rest sit in its header and card. */
const OWN_PAGE: ReadonlySet<ShowcaseTabId> = new Set(['visibility', 'prompts'])

function TabPage({ tab }: { tab: ShowcaseTab }): JSX.Element {
  const View = VIEWS[tab.id]
  return OWN_PAGE.has(tab.id) ? <View /> : <SimplePage tab={tab} />
}

/** The app window with the open tab's page inside it. */
function ShowcaseWindow({ active }: { active: ShowcaseTabId }): JSX.Element {
  const tab = SHOWCASE_TABS.find(item => item.id === active) ?? SHOWCASE_TABS[0]
  return (
    <AppWindow menu={tab.menu}>
      {SHOWCASE_TABS.map(item => (
        <TabsContent
          key={item.id}
          value={item.id}
          className="animate-showcase-rise h-full motion-reduce:animate-none"
        >
          <TabPage tab={item} />
        </TabsContent>
      ))}
    </AppWindow>
  )
}

/**
 * The product, page by page. The tabs move on by themselves while the section is on
 * screen, wait while the pointer or the keyboard is on it, and stop once a visitor picks one.
 */
export function ProductShowcase(): JSX.Element {
  const { active, auto, running, advance, pick, stage } = useTour(TAB_IDS)
  return (
    <div
      {...stage}
      role="group"
      aria-label="Inside Signalor.ai"
      className="mt-12 text-left sm:mt-14"
    >
      <Tabs
        value={active}
        onValueChange={value => pick(value as ShowcaseTabId)}
        className="w-full flex-col items-center gap-5"
      >
        <TabsList className="grid h-auto! w-full max-w-sm grid-cols-2 gap-1 rounded-lg bg-[var(--cat-track)] p-1 md:inline-flex md:w-auto md:max-w-none">
          {SHOWCASE_TABS.map(item => (
            <ShowcaseTrigger
              key={item.id}
              tab={item}
              filling={auto && item.id === active}
              running={running}
              onFilled={advance}
            />
          ))}
        </TabsList>
        <div className={STAGE}>
          <ShowcaseWindow active={active} />
        </div>
      </Tabs>
    </div>
  )
}
