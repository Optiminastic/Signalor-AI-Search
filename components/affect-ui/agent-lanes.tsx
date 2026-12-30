'use client'

// From affectUI (https://www.affectui.com, github.com/flohoeller/affectui).
// MIT License, Copyright (c) 2026 Florian Höller (adfects). Full text in ./LICENSE.
// Changed: colours and font come from our tokens, the axis is made of named columns
// instead of minutes, and time runs once on scroll instead of live.

import type { ReactNode } from 'react'

import { useElementSize } from '@/hooks/useElementSize'
import { useScene } from '@/hooks/useScene'

import { PixelMark, type PixelPattern } from './pixel-mark'

/*
 * Agent Lanes - one row per worker, their tasks as blocks along a shared time axis.
 * Blocks grow as time passes; dashed curves show one worker handing over to the next.
 */

export interface LaneTask {
  name: string
  /** Start and end on the axis, 0 to 100 */
  from: number
  to: number
  logos?: readonly string[]
  /** Label of the flag on a task that waits for a person */
  flag?: string
}

export interface Lane {
  name: string
  role: string
  mark: PixelPattern
  tasks: readonly LaneTask[]
}

/** A hand-over: where it leaves and where it lands, as lane index and axis position. */
export interface LaneHandoff {
  from: readonly [lane: number, at: number]
  to: readonly [lane: number, at: number]
}

export interface AgentLanesProps {
  title: string
  /** Names of the axis columns, e.g. the days */
  columns: readonly string[]
  lanes: readonly Lane[]
  handoffs?: readonly LaneHandoff[]
  aside?: ReactNode
}

type TaskStatus = 'ahead' | 'running' | 'done' | 'waiting'

const COLUMN_MS = 1100
const ROW_HEIGHT = 52
const FULL = 100

function statusOf(task: LaneTask, now: number): TaskStatus {
  if (now <= task.from) return 'ahead'
  if (task.flag) return 'waiting'
  return now < task.to ? 'running' : 'done'
}

interface TaskBlockProps {
  task: LaneTask
  now: number
}

function TaskBlock({ task, now }: TaskBlockProps): JSX.Element {
  const status = statusOf(task, now)
  const width = Math.max(0, Math.min(task.to, now) - task.from)
  return (
    <li
      className="ui-alc__block"
      data-status={status}
      style={{ left: `${task.from}%`, width: `${width}%` }}
    >
      {task.logos?.map(logo => (
        <img key={logo} src={logo} alt="" width={13} height={13} />
      ))}
      <span className="ui-alc__label">{task.name}</span>
      {task.flag && <span className="ui-alc__flag">{task.flag}</span>}
    </li>
  )
}

interface CurvesProps {
  handoffs: readonly LaneHandoff[]
  now: number
}

function Curves({ handoffs, now }: CurvesProps): JSX.Element {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>()
  return (
    <div ref={ref} className="ui-alc__curves" aria-hidden="true">
      <svg width={width} height={height}>
        {handoffs
          .filter(handoff => now > handoff.to[1])
          .map(({ from, to }) => {
            const [x1, x2] = [from[1], to[1]].map(at => (at / FULL) * width)
            const [y1, y2] = [from[0], to[0]].map(lane => (lane + 0.5) * ROW_HEIGHT)
            const bend = 22
            return (
              <path
                key={`${from.join()}-${to.join()}`}
                d={`M${x1} ${y1}C${(x1 ?? 0) + bend} ${y1} ${(x2 ?? 0) - bend} ${y2} ${x2} ${y2}`}
              />
            )
          })}
      </svg>
    </div>
  )
}

function LaneHead({ lane, now }: { lane: Lane; now: number }): JSX.Element {
  const busy = lane.tasks.some(task => statusOf(task, now) === 'running')
  return (
    <div className="ui-alc__agent">
      <span className="ui-alc__avatar">
        <PixelMark pattern={lane.mark} busy={busy} />
      </span>
      <span className="ui-alc__who">
        <span className="ui-alc__name">{lane.name}</span>
        <span className="ui-alc__role">{lane.role}</span>
      </span>
    </div>
  )
}

export function AgentLanes({
  title,
  columns,
  lanes,
  handoffs = [],
  aside,
}: AgentLanesProps): JSX.Element {
  const { ref, frame } = useScene({ frames: columns.length + 1, frameMs: COLUMN_MS })
  const now = (frame / columns.length) * FULL
  return (
    <section ref={ref} className="ui-alc" aria-label={title}>
      {/* React 19 hoists this into <head> once, no matter how many instances render */}
      <style href="ui-agent-lanes" precedence="default">
        {css}
      </style>
      <header className="ui-alc__bar">
        <span className="ui-alc__title">{title}</span>
        {aside}
      </header>
      <div className="ui-alc__body">
        <div className="ui-alc__agents">
          {lanes.map(lane => (
            <LaneHead key={lane.name} lane={lane} now={now} />
          ))}
        </div>
        <div className="ui-alc__track" style={{ height: lanes.length * ROW_HEIGHT }}>
          <div className="ui-alc__grid" aria-hidden="true">
            {columns.map(column => (
              <span key={column}>
                <b>{column}</b>
              </span>
            ))}
          </div>
          <Curves handoffs={handoffs} now={now} />
          {lanes.map(lane => (
            <ul key={lane.name} className="ui-alc__lane" aria-label={lane.name}>
              {lane.tasks.map(task => (
                <TaskBlock key={task.name} task={task} now={now} />
              ))}
            </ul>
          ))}
          <span className="ui-alc__now" style={{ left: `${now}%` }} aria-hidden="true">
            <b>Now</b>
          </span>
        </div>
      </div>
    </section>
  )
}

const css = `
.ui-alc {
  --ui-alc-grid: color-mix(in srgb, var(--foreground) 8%, transparent);
  --ui-alc-rail: color-mix(in srgb, var(--foreground) 32%, transparent);
  --ui-alc-shadow: 0 0 0 0.5px var(--border), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  width: 100%;
  border-radius: 12px;
  background: var(--card);
  box-shadow: var(--ui-alc-shadow);
  container: ui-alc / inline-size;
  font-size: 13px;
  line-height: 20px;
  color: var(--muted-foreground);
  text-align: left;
}
.ui-alc ul { margin: 0; padding: 0; list-style: none; }
.ui-alc b { font-weight: 500; }
.ui-alc__bar { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 0.5px solid var(--border); }
.ui-alc__title { flex: 1 1 0%; min-width: 0; font-weight: 500; color: var(--foreground); }
.ui-alc__body { display: grid; grid-template-columns: 168px minmax(0, 1fr); padding: 38px 24px 14px 0; }

.ui-alc__agent { display: flex; align-items: center; gap: 10px; min-width: 0; height: ${ROW_HEIGHT}px; padding: 0 12px 0 16px; }
.ui-alc__avatar { display: grid; flex: 0 0 auto; place-items: center; width: 28px; height: 28px; border-radius: 8px; box-shadow: var(--ui-alc-shadow); color: var(--primary); }
.ui-alc__who { display: grid; min-width: 0; }
.ui-alc__who > * { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.ui-alc__name { font-weight: 500; line-height: 18px; color: var(--foreground); }
.ui-alc__role { font-size: 12px; line-height: 16px; }

.ui-alc__track { position: relative; }
.ui-alc__grid { position: absolute; inset: 0; display: flex; }
.ui-alc__grid > span { position: relative; flex: 1 1 0%; border-left: 1px dashed var(--ui-alc-grid); }
.ui-alc__grid b { position: absolute; bottom: calc(100% + 8px); left: 0; font-size: 12px; font-weight: 400; line-height: 16px; }
.ui-alc__curves { position: absolute; inset: 0; pointer-events: none; }
.ui-alc__curves svg { display: block; }
.ui-alc__curves path { fill: none; stroke: var(--ui-alc-rail); stroke-width: 1.25; stroke-dasharray: 3 3; animation: ui-alc-in 300ms ease both; }

.ui-alc__lane { position: relative; height: ${ROW_HEIGHT}px; border-bottom: 0.5px solid var(--ui-alc-grid); }
.ui-alc__block { position: absolute; top: 9px; bottom: 9px; display: flex; align-items: center; gap: 6px; overflow: hidden; border-radius: 8px; background: color-mix(in srgb, var(--foreground) 6%, var(--card)); font-size: 12.5px; font-weight: 500; color: var(--foreground); white-space: nowrap; transition: width ${COLUMN_MS}ms linear, background-color 300ms ease, color 300ms ease; }
.ui-alc__block > :first-child { margin-left: 10px; }
.ui-alc__block > img { flex: 0 0 auto; width: 13px; height: 13px; object-fit: contain; }
.ui-alc__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; padding-right: 8px; }
.ui-alc__block[data-status="running"] { background: color-mix(in srgb, var(--primary) 10%, var(--card)); color: var(--primary-ink); box-shadow: inset -2px 0 0 var(--primary); }
.ui-alc__block[data-status="waiting"] { background: color-mix(in srgb, var(--warning) 12%, var(--card)); color: var(--warning); }
.ui-alc__flag { flex: 0 0 auto; margin: 0 6px 0 auto; padding: 0 7px; border-radius: 5px; background: var(--card); box-shadow: var(--ui-alc-shadow); font-size: 11.5px; line-height: 20px; }

.ui-alc__now { position: absolute; top: -6px; bottom: 0; width: 0; border-left: 1.5px solid var(--primary); pointer-events: none; transition: left ${COLUMN_MS}ms linear; }
.ui-alc__now > b { position: absolute; bottom: 100%; left: 0; padding: 0 7px; border-radius: 5px; background: var(--primary-strong); color: var(--primary-foreground); font-size: 11.5px; line-height: 20px; transform: translateX(-50%); }

/* Mid widths: the task names matter more than their logos. */
@container ui-alc (max-width: 760px) {
  .ui-alc__body { grid-template-columns: 148px minmax(0, 1fr); }
  .ui-alc__block { font-size: 12px; }
  .ui-alc__block > img { display: none; }
  .ui-alc__block > .ui-alc__label { margin-left: 7px; padding-right: 4px; }
}
@container ui-alc (max-width: 560px) {
  .ui-alc__body { grid-template-columns: 52px minmax(0, 1fr); padding-right: 20px; }
  .ui-alc__agent { padding: 0 8px 0 12px; }
  .ui-alc__who, .ui-alc__flag, .ui-alc__block > img { display: none; }
  .ui-alc__block { font-size: 11.5px; }
  .ui-alc__block > .ui-alc__label { margin-left: 7px; padding-right: 4px; }
}

@keyframes ui-alc-in { 0% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .ui-alc__curves path { animation: none; }
  .ui-alc__block, .ui-alc__now { transition: none; }
}
`
