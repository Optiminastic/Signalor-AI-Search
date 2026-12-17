'use client'

import { useState } from 'react'

import { spreadTimes } from '@/features/catalyst/calendar/article-events'
import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { DialogFooter } from '@/features/catalyst/components/content-studio/DialogFooter'
import { Field } from '@/features/catalyst/components/content-studio/Field'
import { INPUT } from '@/features/catalyst/components/content-studio/settings-patch'
import { TargetPicker } from '@/features/catalyst/components/content-studio/TargetPicker'
import { useScheduleArticles } from '@/hooks/useArticleCalendar'
import { studioErrorMessage, useArticles, usePublishTargets } from '@/hooks/useContentStudio'
import type { ScheduleResult } from '@/lib/api/content-calendar'
import type { ArticleSummary, Platform, PublishTarget } from '@/lib/api/content-studio'

import { ArticleChecklist } from './ArticleChecklist'

interface ScheduleArticlesDialogProps {
  slug: string
  /** YYYY-MM-DD for the first article. */
  day: string
  onClose: () => void
}

const HEADER = (
  <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">Schedule articles</h2>
)

/** Written articles that can go live: finished and not flagged by the check. */
export function schedulable(articles: ArticleSummary[]): ArticleSummary[] {
  return articles.filter(a => a.status === 'ready' && a.check_passed !== false)
}

function Results({
  results,
  articles,
}: {
  results: ScheduleResult[]
  articles: ArticleSummary[]
}): JSX.Element {
  const name = (id: number): string => {
    const a = articles.find(x => x.id === id)
    return a ? a.title || a.topic : `Article ${id}`
  }
  return (
    <ul className="flex flex-col gap-1 px-5 pb-4 text-[12.5px]">
      {results.map(r => (
        <li
          key={r.article_id}
          className={r.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-[#e04a3d]'}
        >
          {name(r.article_id)}: {r.ok ? 'scheduled' : r.detail}
        </li>
      ))}
    </ul>
  )
}

interface Timing {
  first: string
  time: string
  every: number
}

const EVERY = [1, 2, 3, 7]

function EverySelect({
  value,
  onChange,
}: {
  value: number
  onChange: (n: number) => void
}): JSX.Element {
  return (
    <Field label="One every">
      <select className={INPUT} value={value} onChange={e => onChange(Number(e.target.value))}>
        {EVERY.map(n => (
          <option key={n} value={n}>
            {n === 1 ? 'day' : `${n} days`}
          </option>
        ))}
      </select>
    </Field>
  )
}

function TimingFields({
  value,
  onChange,
}: {
  value: Timing
  onChange: (t: Timing) => void
}): JSX.Element {
  return (
    <div className="grid grid-cols-3 gap-3">
      <Field label="First day">
        <input
          type="date"
          className={INPUT}
          value={value.first}
          onChange={e => onChange({ ...value, first: e.target.value })}
        />
      </Field>
      <Field label="Time">
        <input
          type="time"
          className={INPUT}
          value={value.time}
          onChange={e => onChange({ ...value, time: e.target.value })}
        />
      </Field>
      <EverySelect value={value.every} onChange={every => onChange({ ...value, every })} />
    </div>
  )
}

interface ScheduleForm {
  articles: ArticleSummary[]
  targets: PublishTarget[]
  send: ReturnType<typeof useScheduleArticles>
  picked: number[]
  setPicked: (ids: number[]) => void
  site: PublishTarget | undefined
  setPlatform: (p: Platform) => void
  timing: Timing
  setTiming: (t: Timing) => void
  submit: () => void
  ready: boolean
}

function useScheduleForm(slug: string, day: string): ScheduleForm {
  const articles = schedulable(useArticles(slug).data ?? [])
  const targets = (usePublishTargets(slug).data ?? []).filter(t => t.can_schedule)
  const send = useScheduleArticles(slug)
  const [picked, setPicked] = useState<number[]>([])
  const [platform, setPlatform] = useState<Platform | null>(null)
  const [timing, setTiming] = useState<Timing>({ first: day, time: '09:00', every: 2 })
  const site = targets.find(t => t.platform === platform) ?? targets.find(t => t.connected)
  const submit = (): void => {
    if (!site) return
    const times = spreadTimes(
      picked.length,
      { firstDay: timing.first, time: timing.time },
      timing.every,
    )
    send.mutate({
      platform: site.platform,
      items: picked.map((id, i) => ({ article_id: id, publish_at: times[i] })),
    })
  }
  return {
    articles,
    targets,
    send,
    picked,
    setPicked,
    site,
    setPlatform,
    timing,
    setTiming,
    submit,
    ready: picked.length > 0 && Boolean(site?.connected) && Boolean(timing.first),
  }
}

function FormBody({ f }: { f: ScheduleForm }): JSX.Element {
  return (
    <div className="flex flex-col gap-4 px-5 pb-5">
      <ArticleChecklist articles={f.articles} picked={f.picked} onChange={f.setPicked} />
      <TargetPicker targets={f.targets} value={f.site?.platform ?? null} onChange={f.setPlatform} />
      <TimingFields value={f.timing} onChange={f.setTiming} />
    </div>
  )
}

/** Pick written articles and a site; they're scheduled one every few days at the same time. */
export function ScheduleArticlesDialog({
  slug,
  day,
  onClose,
}: ScheduleArticlesDialogProps): JSX.Element {
  const f = useScheduleForm(slug, day)
  const done = f.send.data
  const label = done ? 'Done' : `Schedule ${f.picked.length || ''}`.trim()
  return (
    <CenterDialog label="Schedule articles" onClose={onClose} header={HEADER}>
      {done ? <Results results={done} articles={f.articles} /> : <FormBody f={f} />}
      <DialogFooter
        label={label}
        busy={f.send.isPending}
        error={f.send.isError ? studioErrorMessage(f.send.error) : ''}
        disabled={!done && !f.ready}
        onCancel={onClose}
        onSubmit={done ? onClose : f.submit}
      />
    </CenterDialog>
  )
}
