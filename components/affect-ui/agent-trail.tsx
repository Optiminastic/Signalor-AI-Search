'use client'

// From affectUI (https://www.affectui.com, github.com/flohoeller/affectui).
// MIT License, Copyright (c) 2026 Florian Höller (adfects). Full text in ./LICENSE.
// Changed: colours and font come from our tokens, rows are not collapsible, and the job
// plays on scroll until it reaches the step that needs a person.

import type { ReactNode } from 'react'

import { useScene } from '@/hooks/useScene'

/*
 * Agent Trail - a job as a line of steps. The line fills as steps finish, a step with
 * details branches off while they show, and the last step waits for approval.
 */

export interface TrailStep {
  title: string
  logo: string
  /** How long it took, shown once done */
  time?: string
  /** What it says while it runs, e.g. "Reading" */
  verb?: string
  details?: readonly string[]
}

export interface AgentTrailProps {
  task: string
  /** The last step is the one that waits for approval */
  steps: readonly TrailStep[]
  gateLabel: string
  aside?: ReactNode
}

type StepState = 'done' | 'running' | 'pending' | 'gate'

const STEP_MS = 1500

function stateOf(index: number, frame: number, last: number): StepState {
  if (index === last) return 'gate'
  if (index < frame) return 'done'
  return index === frame ? 'running' : 'pending'
}

function Mark({ state }: { state: StepState }): JSX.Element {
  return (
    <span className="ui-atrc__mark" data-kind={state} aria-hidden="true">
      <svg viewBox="0 0 16 16" width="16" height="16">
        {state === 'done' && <path d="M5 8.3L7 10.2L11 6" pathLength="1" />}
        {state === 'running' && (
          <>
            <circle className="ui-atrc__track" cx="8" cy="8" r="6.25" />
            <circle className="ui-atrc__arc" cx="8" cy="8" r="6.25" pathLength="40" />
          </>
        )}
        {state === 'gate' && <circle cx="8" cy="8" r="6.25" />}
      </svg>
    </span>
  )
}

interface DetailsProps {
  details: readonly string[]
  open: boolean
}

function Details({ details, open }: DetailsProps): JSX.Element {
  return (
    <div className="ui-atrc__subs" data-open={open ? '' : undefined}>
      <ul>
        {details.map(detail => (
          <li key={detail} className="ui-atrc__sub">
            <span className="ui-atrc__dot" aria-hidden="true" />
            {detail}
          </li>
        ))}
      </ul>
    </div>
  )
}

interface StepProps {
  step: TrailStep
  state: StepState
  /** The gate lights up once everything before it is done */
  waiting: boolean
  gateLabel: string
}

function Step({ step, state, waiting, gateLabel }: StepProps): JSX.Element {
  const reached = state === 'done' || state === 'running' || waiting
  return (
    <li
      className="ui-atrc__step"
      data-state={state}
      data-waiting={waiting ? '' : undefined}
      data-reached={reached ? '' : undefined}
    >
      <div className="ui-atrc__row">
        <Mark state={state} />
        <span className="ui-atrc__logo">
          {}
          <img src={step.logo} alt="" width={12} height={12} />
        </span>
        <span className="ui-atrc__title">{step.title}</span>
        {state === 'done' && <span className="ui-atrc__time">{step.time}</span>}
        {state === 'running' && <span className="ui-atrc__status">{step.verb}</span>}
        {waiting && <span className="ui-atrc__badge">{gateLabel}</span>}
      </div>
      {step.details && (
        <Details details={step.details} open={state === 'done' || state === 'running'} />
      )}
    </li>
  )
}

export function AgentTrail({ task, steps, gateLabel, aside }: AgentTrailProps): JSX.Element {
  const last = steps.length - 1
  const { ref, frame } = useScene({ frames: steps.length, frameMs: STEP_MS })
  return (
    <section ref={ref} className="ui-atrc" aria-label={task}>
      {/* React 19 hoists this into <head> once, no matter how many instances render */}
      <style href="ui-agent-trail" precedence="default">
        {css}
      </style>
      <header className="ui-atrc__head">
        <span className="ui-atrc__task">{task}</span>
        {aside}
        <span className="ui-atrc__count">
          {Math.min(frame, last)}/{steps.length}
        </span>
      </header>
      <ol>
        {steps.map((step, index) => (
          <Step
            key={step.title}
            step={step}
            state={stateOf(index, frame, last)}
            waiting={index === last && frame === last}
            gateLabel={gateLabel}
          />
        ))}
      </ol>
    </section>
  )
}

const css = `
.ui-atrc {
  --ui-atrc-line: color-mix(in srgb, var(--foreground) 12%, var(--card));
  --ui-atrc-wash: color-mix(in srgb, var(--primary) 13%, var(--card));
  --ui-atrc-shadow: 0 0 0 0.5px var(--border), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --ui-atrc-ease: cubic-bezier(0.22, 1, 0.36, 1);
  width: 100%;
  max-width: 440px;
  min-height: 292px;
  padding: 4px 8px 10px;
  border-radius: 12px;
  background: var(--card);
  box-shadow: var(--ui-atrc-shadow);
  font-size: 13.5px;
  line-height: 20px;
  color: var(--foreground);
  text-align: left;
}
.ui-atrc :is(ol, ul) { margin: 0; padding: 0; list-style: none; }
.ui-atrc svg { display: block; }
.ui-atrc__head { display: flex; align-items: center; gap: 10px; height: 40px; margin: 0 -8px 6px; padding: 0 16px; border-bottom: 0.5px solid var(--border); }
.ui-atrc__task { flex: 1 1 0%; min-width: 0; overflow: hidden; font-weight: 500; white-space: nowrap; text-overflow: ellipsis; }
.ui-atrc__count { flex: 0 0 auto; font-size: 12px; color: var(--muted-foreground); font-variant-numeric: tabular-nums; }

.ui-atrc__step { position: relative; }
.ui-atrc__step + .ui-atrc__step::before { content: ""; position: absolute; top: -10px; left: 16.25px; width: 1.5px; height: 20px; background: var(--ui-atrc-line); transition: background-color 400ms ease; }
.ui-atrc__step + .ui-atrc__step[data-reached]::before { background: var(--primary); }
.ui-atrc__step:has(.ui-atrc__subs)::after { content: ""; position: absolute; top: 26px; bottom: 0; left: 16.25px; width: 1.5px; background: var(--ui-atrc-line); transition: background-color 400ms ease; }
.ui-atrc__step[data-state="done"]:has(.ui-atrc__subs)::after { background: var(--primary); }
.ui-atrc__row { display: flex; align-items: center; height: 36px; padding: 0 8px; }

.ui-atrc__mark { position: relative; z-index: 1; display: grid; flex: 0 0 auto; width: 18px; height: 16px; margin-right: 12px; place-items: center; }
.ui-atrc__mark > svg { border-radius: 50%; background: var(--card); }
.ui-atrc__mark :is(path, circle) { fill: none; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.ui-atrc__mark[data-kind="pending"] > svg { box-shadow: inset 0 0 0 1.5px var(--ui-atrc-line); }
.ui-atrc__mark[data-kind="done"] > svg { background: var(--ui-atrc-wash); animation: ui-atrc-pop 380ms var(--ui-atrc-ease) both; }
.ui-atrc__mark[data-kind="done"] path { stroke: var(--primary); stroke-width: 1.8; stroke-dasharray: 1; animation: ui-atrc-draw 360ms var(--ui-atrc-ease) 120ms both; }
.ui-atrc__track { stroke: var(--ui-atrc-wash); }
.ui-atrc__arc { stroke: var(--primary); stroke-dasharray: 12 28; transform-origin: 8px 8px; animation: ui-atrc-spin 900ms linear infinite; }
.ui-atrc__mark[data-kind="gate"] circle { stroke: var(--ui-atrc-line); stroke-dasharray: 2.4 2.5; transition: stroke 300ms ease; }
.ui-atrc__step[data-waiting] .ui-atrc__mark circle { stroke: var(--warning); }

.ui-atrc__logo { display: grid; flex: 0 0 auto; place-items: center; width: 22px; height: 22px; margin-right: 8px; border-radius: 50%; background: var(--card); box-shadow: var(--ui-atrc-shadow); transition: opacity 300ms ease; }
.ui-atrc__logo > img { width: 12px; height: 12px; object-fit: contain; }
.ui-atrc__title { flex: 1 1 0%; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; transition: color 300ms ease; }
.ui-atrc__step:not([data-reached]) .ui-atrc__title { color: var(--muted-foreground); }
.ui-atrc__step:not([data-reached]) .ui-atrc__logo { opacity: 0.55; }
.ui-atrc__time, .ui-atrc__status, .ui-atrc__badge { flex: 0 0 auto; margin-left: 12px; font-size: 12px; font-variant-numeric: tabular-nums; animation: ui-atrc-in 260ms var(--ui-atrc-ease) both; }
.ui-atrc__time { color: var(--muted-foreground); }
.ui-atrc__status { color: var(--primary-ink); font-weight: 500; }
.ui-atrc__badge { padding: 0 7px; border-radius: 6px; background: color-mix(in srgb, var(--warning) 11%, transparent); color: var(--warning); font-weight: 500; }

.ui-atrc__subs { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 420ms var(--ui-atrc-ease), opacity 260ms ease; }
.ui-atrc__subs[data-open] { grid-template-rows: 1fr; opacity: 1; }
.ui-atrc__subs > ul { min-height: 0; overflow: hidden; }
.ui-atrc__sub { position: relative; display: flex; align-items: center; gap: 10px; height: 26px; padding-left: 46px; font-size: 12.5px; color: var(--muted-foreground); }
.ui-atrc__sub::before { content: ""; position: absolute; top: 0; left: 17px; width: 24px; height: 13px; border: solid var(--ui-atrc-line); border-width: 0 0 1.5px 1.5px; border-bottom-left-radius: 9px; }
.ui-atrc__dot { flex: 0 0 auto; width: 5px; height: 5px; border-radius: 50%; background: var(--primary); }

@keyframes ui-atrc-spin { 100% { transform: rotate(360deg); } }
@keyframes ui-atrc-pop { 0% { transform: scale(0.5); } }
@keyframes ui-atrc-draw {
  0% { stroke-dashoffset: 1; }
  100% { stroke-dashoffset: 0; }
}
@keyframes ui-atrc-in { 0% { opacity: 0; transform: translateY(3px); } }
@media (prefers-reduced-motion: reduce) {
  .ui-atrc *, .ui-atrc *::before, .ui-atrc *::after { animation: none !important; transition: none !important; }
}
`
