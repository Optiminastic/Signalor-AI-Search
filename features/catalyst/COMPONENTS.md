# Catalyst dashboard — component & pattern map

Read this **before** building or changing any `/dashboard` (catalyst) UI. It is the
reuse index: "I need X → use Y (here)." Reusing these keeps every screen visually
consistent and cuts PR churn. Pair it with `DESIGN.md` Part B (the rules) — this
file is the inventory, DESIGN.md is the law.

Golden rule: **search this list first. Do not hand-roll a card, button, meter,
chart, or dropdown that already exists here.**

---

## 1. Layout & shell

| Need                                                                                                                                                                                                                                                                                  | Use                                                                                                                                                   | Path                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Card / panel shell                                                                                                                                                                                                                                                                    | `Card` (+ `CardHead` for title + optional action link)                                                                                                | `components/Card.tsx`, `components/CardHead.tsx`          |
| Visibility-page card head                                                                                                                                                                                                                                                             | `VisCardHead`                                                                                                                                         | `components/visibility/VisCardHead.tsx`                   |
| Page frame (sidebar + scroll + agent panel)                                                                                                                                                                                                                                           | `CatalystShell`                                                                                                                                       | `components/CatalystShell.tsx`                            |
| Sidebar section (small caps label; a hairline in the collapsed rail)                                                                                                                                                                                                                  | `NavSection`                                                                                                                                          | `components/NavSection.tsx`                               |
| Overview page (header, toolbar, KPIs, chart)                                                                                                                                                                                                                                          | `DashboardContent` → `overview/OverviewView` (`OverviewHeader`, `KpiStrip`, `AnalyticsCard`, `LeaderboardCard`)                                       | `components/DashboardContent.tsx`, `components/overview/` |
| KPI tile (accent bar, value + % change, absolute change row)                                                                                                                                                                                                                          | `KpiTile` (+ `formatKpi`, `formatChange`), `InfoTip`                                                                                                  | `components/overview/KpiTile.tsx`                         |
| Stacked bars per analysis (striped active bar, light tooltip with logos)                                                                                                                                                                                                              | `StackedBarChart` (geometry: `stacked-bars.ts`), `BarTooltip`                                                                                         | `components/overview/StackedBarChart.tsx`                 |
| Line view of the same data (smooth lines, fading colour fills, logo + value pinned on each line, date pill)                                                                                                                                                                           | `TrendLineChart` + `LineMarkers` (switch: `Segmented` Bars/Lines in `AnalyticsCard`)                                                                  | `components/overview/TrendLineChart.tsx`                  |
| Shared chart parts (gridlines, date labels, hovered analysis)                                                                                                                                                                                                                         | `ChartGrid`, `ChartXLabels`, `useActiveIndex`                                                                                                         | `components/overview/`                                    |
| Pill tabs / segmented control                                                                                                                                                                                                                                                         | `Segmented`                                                                                                                                           | `components/overview/Segmented.tsx`                       |
| Brand/competitor chart key                                                                                                                                                                                                                                                            | `TrendLegend`                                                                                                                                         | `components/overview/TrendLegend.tsx`                     |
| Ranked brands (logo, tick meter, change)                                                                                                                                                                                                                                              | `LeaderboardCard` (data: `leaderboard()` in `overview-metrics.ts`)                                                                                    | `components/overview/LeaderboardCard.tsx`                 |
| Visibility by engine (editorial pie: wedge per engine, big labels on leader lines; best/change/avg rank)                                                                                                                                                                              | `EngineVisibilityCard`, `EnginePie` (geometry: `engine-pie.ts`; data: `engineBreakdown`/`engineSummary`)                                              | `components/overview/`                                    |
| Sentiment (score gauge, positive/neutral/negative split, tone per engine)                                                                                                                                                                                                             | `SentimentCard` (data: `sentimentBreakdown` in `overview-sentiment.ts`; score = the Sentiment KPI)                                                    | `components/overview/SentimentCard.tsx`                   |
| Citation changes table (All / New / Increased / Decreased / Stable tabs with count badges; share meter, before → now, status with icon)                                                                                                                                               | `CitationChangesCard`, `CitationChangesTable` (data: `citationChanges`, `rowsForTab`, `tabCounts` in `overview-citation-changes.ts`)                  | `components/overview/`                                    |
| Domain analysis (overlapping category bubbles sized by citations, category tiles, most-cited sites strip)                                                                                                                                                                             | `DomainAnalysisCard`, `CategoryBubbles` (layout: `bubble-pack.ts`), `CategoryList` (data: `domainAnalysis`, `DOMAIN_CATEGORIES`)                      | `components/overview/`                                    |
| Plan tab (roadmap of deliverables: lag cards, Smart Forecast, SOW & Governance)                                                                                                                                                                                                       | `PlanView` (state: `usePlanPage`; data: `usePlanStore`, sample data until the plan API)                                                               | `components/plan/`                                        |
| Calendar tab (the Growth Agent's month plan day by day: channel filter, day details, skip/restore, review link; "working now" strip and pulsing chips; task types Content / Outreach / Social media / Website fixes; weekly routines on their weekday; "Mark done" for website fixes) | `CalendarView`, `CalendarBoard`, `WorkingNow` (data: `usePlanCalendar` → `GET /api/growth/programs/<org>/plan/`; maths: `calendar/calendar-model.ts`) | `components/calendar/`                                    |
| A task's flow (stages stepper, "working now", draft history, agent log) in a side sheet                                                                                                                                                                                               | `TaskFlowSheet`, `FlowStepper`, `FlowLog` (data: `useTaskFlow` → `GET .../tasks/<id>/flow/`)                                                          | `components/calendar/`                                    |
| Agent mode Runs tab (routine on/off, weekday, Run now; run history with each step in plain words)                                                                                                                                                                                     | `RunsPanel`, `RoutineCard`, `RunRow`, `RunSteps` (data: `useAgentRuns`, `useAgentRunDetail`; wording: `agent-runs.ts`)                                | `components/agent-page/runs/`                             |
| More apps on the Integrations page (Composio: connect, disconnect, per-brand state)                                                                                                                                                                                                   | `MoreAppsSection` (data: `useMoreApps` → `/api/growth/programs/<org>/connectors/`)                                                                    | `components/integrations/`                                |
| Agent reply formatting (sections, tables, callouts, bullets, numbered steps, bold, code, links)                                                                                                                                                                                       | `AgentRichText` (parsing: `agent-page/rich-text.ts`)                                                                                                  | `components/agent-page/`                                  |
| Plan forecast maths (lags, 3-date forecast), view model, SOW progress, CSV import/export                                                                                                                                                                                              | `plan-forecast.ts`, `plan-view-model.ts`, `plan-sow.ts`, `plan-csv.ts`, `plan-details.ts`                                                             | `features/catalyst/plan/`                                 |
| CSV download in the browser                                                                                                                                                                                                                                                           | `downloadCsv`                                                                                                                                         | `lib/download-csv.ts`                                     |
| Import deliverables from ChatGPT / Claude (paste) or Excel / Word (file), with a review step                                                                                                                                                                                          | `ImportDeliverables` (state: `useDeliverableImport`; parsing: `plan-import-text.ts`, `plan-import-office.ts`, `plan-import-file.ts`)                  | `components/plan/`                                        |
| Read a file out of a zip (.xlsx / .docx) without a library                                                                                                                                                                                                                            | `readZipText`                                                                                                                                         | `lib/zip-read.ts`                                         |
| Signals → Outcomes (what each action caused; backlink ROI)                                                                                                                                                                                                                            | `OutcomesActionsView`, `OutcomesBacklinksView` (data: `useSignalActions`, sample until the action-ledger API; maths: `signals-view-model.ts`)         | `components/outcomes/`                                    |
| Shopping > Insights (sales from AI answers and backlinks: totals, funnel, by source, top actions)                                                                                                                                                                                     | `ShoppingInsightsView` (data: `useShoppingInsights` → `GET /api/signals/runs/s/<slug>/sales/`; sample in design previews)                             | `components/shopping/insights/`                           |
| Shopping tabs (Insights / Readiness, `?view=`)                                                                                                                                                                                                                                        | `ShoppingView` (Readiness = `ShoppingReadinessView`, the Shopify catalog score)                                                                       | `components/shopping/`                                    |
| Statistics strip cell (label + info tip, big number, footer)                                                                                                                                                                                                                          | `StatCell`                                                                                                                                            | `components/StatCell.tsx`                                 |
| Toolbar dropdown (native select, outline control, chevron)                                                                                                                                                                                                                            | `ToolbarSelect`                                                                                                                                       | `components/ToolbarSelect.tsx`                            |
| Prompt performance (big share + tiles, every AI answer as a bar in its engine colour with a pin, top 5 prompts)                                                                                                                                                                       | `PromptPerformanceCard`, `AnswerProgress`, `PromptList` (data: `promptPerformance`, `answerBars` in `overview-prompts.ts`)                            | `components/overview/`                                    |
| Big number over a caption (card stat rows)                                                                                                                                                                                                                                            | `OverviewStat`                                                                                                                                        | `components/overview/OverviewStat.tsx`                    |
| "+1.8 pts" change, green/red                                                                                                                                                                                                                                                          | `PointsChange`                                                                                                                                        | `components/overview/PointsChange.tsx`                    |
| CSV export of the Overview                                                                                                                                                                                                                                                            | `ExportButton` (`overviewCsv` in `overview-export.ts`)                                                                                                | `components/overview/ExportButton.tsx`                    |
| Empty / error / loading wrapper                                                                                                                                                                                                                                                       | `DataState`                                                                                                                                           | `components/DataState.tsx`                                |

Overview grid convention: 3 equal columns (`grid sm:grid-cols-2 xl:grid-cols-3`,
`items-start`), each column a `flex flex-col gap-2` that stacks its own cards
(masonry). Full-width table/map cards go in a `flex flex-col` below the columns.

---

## 2. Metric & value display

| Need                           | Use                                        | Path                                           |
| ------------------------------ | ------------------------------------------ | ---------------------------------------------- |
| Big number + delta pill        | `Metric` (wraps `Badge`)                   | `components/Metric.tsx`                        |
| Up/down delta pill (green/red) | `Badge`, `Delta`, `visibility/MetricDelta` | `components/Badge.tsx`, `components/Delta.tsx` |
| Animated count-up number       | `AnimatedScore` (rAF + easeOutCubic)       | `components/cards/AnimatedScore.tsx`           |

---

## 3. Charts (all hand-rolled inline SVG — there is NO chart library; do not add one)

| Need                                | Use                                                                  | Path                                                   |
| ----------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ |
| White surface a graph sits on       | `ChartFrame` (already baked into every chart below except Sparkline) | `components/ChartFrame.tsx`                            |
| Sparkline (mini area+line)          | `Sparkline`                                                          | `components/visibility/Sparkline.tsx`                  |
| Hero trend line (red→blue gradient) | `GeoTrendLine`                                                       | `components/cards/GeoTrendLine.tsx`                    |
| Simple line / area                  | `LineChart`, `AreaChart`                                             | `components/LineChart.tsx`, `components/AreaChart.tsx` |
| Multi-series line (grid + axes)     | `MultiLineChart`                                                     | `components/insights/MultiLineChart.tsx`               |
| Donut / progress ring (270° gauge)  | `GaugeRing`                                                          | `components/visibility/GaugeRing.tsx`                  |
| Vertical bars per engine (w/ logos) | `MiniBars`                                                           | `components/visibility/MiniBars.tsx`                   |
| Two-series grouped columns          | `GroupedColumns`                                                     | `components/GroupedColumns.tsx`                        |
| Radar / spider                      | `Radar`                                                              | `components/Radar.tsx`                                 |
| Heatmap grid                        | `Heatmap`                                                            | `components/Heatmap.tsx`                               |

For gradient fills/strokes copy the `<linearGradient>` pattern in `AreaChart` /
`GeoTrendLine`; use `vectorEffect="non-scaling-stroke"` + `preserveAspectRatio="none"`.

---

## 4. Progress / score / percentage bars — ALWAYS the segmented tick meter

| Need                       | Use        | Path                                 |
| -------------------------- | ---------- | ------------------------------------ |
| Any progress/score/% bar   | `TickBar`  | `components/brands/BrandBits.tsx`    |
| Segmented fill meter (alt) | `BarMeter` | `components/visibility/BarMeter.tsx` |

**Never** use a solid/rounded `rounded-full` fill bar for a metric — DESIGN.md
mandates the tick meter. Filled ticks `bg-[#e04a3d]`, empty `bg-[var(--cat-hover)]`.

---

## 5. Controls, buttons, dropdowns

| Need                                      | Use                                                                            | Path                                        |
| ----------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------- |
| Brand CTA (primary button)                | `PrimaryButton` (pass `icon`, `iconOnly`)                                      | `components/PrimaryButton.tsx`              |
| Secondary chip / icon tile / search field | `control-styles` (`CONTROL_CHIP`, `ICON_TILE`, `CONTROL_RING`, `SEARCH_FIELD`) | `components/control-styles.ts`              |
| Dropdown / menu                           | copy the share-menu pattern (button + `role="menu"` popover)                   | `components/tasks/detail/TaskShareMenu.tsx` |
| Segmented tab control (1D/1W/…)           | `RangeTabs`                                                                    | `components/RangeTabs.tsx`                  |
| Engine / company logo tile                | `EngineLogo`                                                                   | `components/EngineLogo.tsx`                 |
| Tooltip (accessible)                      | `Tooltip` (radix)                                                              | `features/site/components/ui/tooltip.tsx`   |

Note: `@radix-ui/react-select` is unused and menus are hand-rolled; `@base-ui/react` now
backs the shadcn primitives in `components/ui/` (button, badge, tabs, accordion, separator).
All controls are **34px tall** so toolbars line up.

---

## 6. Tokens, colors, sizes (never hardcode)

- **Surface tokens** (light+dark aware CSS vars, in `app/globals.css`): `--cat-canvas`,
  `--cat-content`, `--cat-card`, `--cat-track`, `--cat-hover`, `--cat-border`,
  `--cat-grid`, `--cat-ink` / `--cat-ink-2` / `--cat-ink-3` (all three pass WCAG AA 4.5:1 on every
  surface in both themes; don't lighten text with opacity, e.g. `/60`, it breaks that). Use `bg-[var(--cat-card)]`,
  `text-[var(--cat-ink-2)]`, etc. — **never** raw `bg-white` / `text-gray-500`.
- **Brand palette constants** (`features/catalyst/constants.ts`): `BRAND` (#e04a3d),
  `BRAND_STRONG`, `BRAND_SOFT`, `GREEN`, `YELLOW`, `BLUE`, `PURPLE`, `POS`/`POS_BG`,
  `NEG`/`NEG_BG`. SVG strokes/fills import these (a stroke needs a concrete color).
- **Sizes**: `LOGO_SIZE` (constants) for logo tiles — don't inline pixel sizes for
  shared elements; add a constant.
- **Icons**: `lucide-react` (`import { Plus } from 'lucide-react'`), rendered at
  size 13–16, `strokeWidth` ~1.8–2.4.

---

## 7. Motion

- Staggered card entrance: add class `cat-stagger` to a grid (children animate in).
  Single element: `cat-rise`. Both respect `prefers-reduced-motion`.
- Count-up numbers: `AnimatedScore` (dashboard) — not `NumberFlow` (marketing only).
- No `framer-motion` in the dashboard; CSS keyframes + rAF only.

---

## 8. Data hooks (TanStack Query — never `fetch()` in a component)

All keyed on the run **slug** from `useActiveProject().slug`; all read
`@/lib/api/analyzer` (or sibling api modules). URL/paths via `useBrandPath()`.

| Data                                                                | Hook                                                    |
| ------------------------------------------------------------------- | ------------------------------------------------------- |
| Active brand + run slug + email                                     | `useActiveProject`                                      |
| Overview rollup (mention/rec/cite %, SoV, trend, engines)           | `useOverview`                                           |
| GEO score + trend for a range                                       | `useGeoScore`                                           |
| Citation coverage (brand/competitor/other)                          | `useCitations`                                          |
| Top AI sources (mentions/sentiment/spark)                           | `useTopSources`                                         |
| Engagement opportunities (backlinks)                                | `useOpportunities`                                      |
| GEO pillars (score breakdown)                                       | `usePillars` / `usePillarBreakdown`                     |
| Competitor visibility matrix                                        | `useCompetitorMatrix` / `useCompetitors`                |
| Tracked prompts                                                     | `usePrompts`                                            |
| Growth Agent plan / AI insights                                     | `useAgentPlan` / `useAgentInsights`                     |
| GA4 world presence                                                  | `useWorldPresence`                                      |
| Re-analyze + cooldown                                               | `useNewAnalysis`, `useAnalysisCooldown`                 |
| Overview KPIs (vs previous analysis)                                | `useOverviewKpis`                                       |
| Brand vs competitors over the last analyses                         | `useCompetitorTrend` (raw matrices: `useRunMatrices`)   |
| Completed analyses of the active brand                              | `useCompletedRuns`                                      |
| Overview maths (visibility, share of voice, changes)                | `features/catalyst/overview-metrics.ts`                 |
| Competitor colours (avatars) / Overview palette                     | `competitorColor` / `overviewColor` in `constants.ts`   |
| Overview sample data (design previews, `NEXT_PUBLIC_OVERVIEW_DEMO`) | `useOverviewData`, `features/catalyst/overview-demo.ts` |

Building a card? Add a thin hook in `hooks/` that adapts an api call to a typed
view model (see `useTopSources.ts` / `useOpportunities.ts` as the template), then a
component in `components/cards/`.

---

## 9. Conventions (enforced by `pnpm lint` + `pnpm type-check`)

- One component per file; **named exports** (default only for `app/` pages/layouts).
- Prop `interface` declared above the component; explicit return types; no `any`.
- `'use client'` only on leaf components that need state/effects/handlers.
- Functions ≤ 40 lines / complexity ≤ 10 → extract subcomponents (see how the cards
  split into `CoverageSummary`, `DonutArcs`, `SourcesTable`, etc.).
- Run `pnpm lint --max-warnings 0`, `pnpm type-check`, and `pnpm build` before done.
- **Look at the rendered result** — lint/tsc can't see "it looks wrong."
