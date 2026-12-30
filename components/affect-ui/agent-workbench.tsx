'use client'

// From affectUI (https://www.affectui.com, github.com/flohoeller/affectui).
// MIT License, Copyright (c) 2026 Florian Höller (adfects). Full text in ./LICENSE.
// Changed: colours and font come from our tokens, our mark is on the agent, the files are
// web sources, detail popovers are left out, and the job plays on scroll. The styles
// live in ./agent-workbench-styles.

import type { ReactNode } from 'react'

import { SignalorMark } from '@/components/SignalorMark'
import { useElementSize } from '@/hooks/useElementSize'
import { useScene } from '@/hooks/useScene'

import { AGENT_WORKBENCH_CSS } from './agent-workbench-styles'

/*
 * Agent Workbench - a request on the left, the agent in the middle, what it reads on the
 * right and the tools it works in below. Light runs along the wire that is in use.
 */

/** What the agent is connected to while it does a step: the sources, or a tool by name. */
export type WorkbenchTarget = 'request' | 'sources' | (string & {})

export interface WorkbenchStep {
  text: string
  target: WorkbenchTarget
}

export interface WorkbenchSource {
  name: string
  meta: string
  logo: string
}

export interface WorkbenchTool {
  name: string
  logo: string
  access: string
  /** What it last did, before and after this job */
  before: string
  after: string
}

export interface AgentWorkbenchProps {
  person: string
  request: string
  agent: string
  agentRole: string
  steps: readonly WorkbenchStep[]
  /** The line shown once every step is done */
  outcome: string
  sourcesTitle: string
  sources: readonly WorkbenchSource[]
  tools: readonly WorkbenchTool[]
  aside?: ReactNode
}

const STEP_MS = 1700
const VISIBLE_STEPS = 3
/** Distance between the wires where they leave the agent. */
const WIRE_SPREAD = 72
const CORNER = 10

interface LogoProps {
  src: string
  size: number
}

function Logo({ src, size }: LogoProps): JSX.Element {
  return <img src={src} alt="" width={size} height={size} />
}

/** The short wire between two cards of the top row. */
function Link({ on }: { on: boolean }): JSX.Element {
  return <span className="ui-awbc__link" data-on={on ? '' : undefined} aria-hidden="true" />
}

/** Down from the agent, across, and down into a tool, with rounded corners. */
function wirePath(from: number, to: number, height: number): string {
  const middle = height / 2
  if (Math.abs(to - from) < CORNER * 2) return `M${from} 0V${height}`
  const turn = to > from ? CORNER : -CORNER
  return [
    `M${from} 0V${middle - CORNER}Q${from} ${middle} ${from + turn} ${middle}`,
    `H${to - turn}Q${to} ${middle} ${to} ${middle + CORNER}V${height}`,
  ].join('')
}

interface WiresProps {
  tools: readonly WorkbenchTool[]
  target: WorkbenchTarget | null
}

function Wires({ tools, target }: WiresProps): JSX.Element {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>()
  const middle = (tools.length - 1) / 2
  return (
    <div ref={ref} className="ui-awbc__wires" aria-hidden="true">
      <svg width={width} height={height}>
        {width > 0 &&
          tools.map((tool, index) => {
            const from = width / 2 + (index - middle) * WIRE_SPREAD
            const to = ((index + 0.5) / tools.length) * width
            const path = wirePath(from, to, height)
            const on = tool.name === target
            return (
              <g key={tool.name} data-on={on ? '' : undefined}>
                <path d={path} />
                {on && <path className="ui-awbc__light" d={path} pathLength="1" />}
                <circle cx={from} cy={0} r="3.5" />
                <circle cx={to} cy={height} r="3.5" />
              </g>
            )
          })}
      </svg>
    </div>
  )
}

interface AgentCardProps {
  name: string
  role: string
  steps: readonly WorkbenchStep[]
  frame: number
  outcome: string
}

function AgentCard({ name, role, steps, frame, outcome }: AgentCardProps): JSX.Element {
  const finished = frame >= steps.length
  const lines = [...steps.map(step => step.text), outcome]
  const shown = lines.slice(Math.max(0, frame + 1 - VISIBLE_STEPS), frame + 1).reverse()
  return (
    <div className="ui-awbc__card ui-awbc__agent" data-busy={finished ? undefined : ''}>
      <div className="ui-awbc__head">
        <span className="ui-awbc__avatar">
          <SignalorMark className="ui-awbc__mark" />
        </span>
        <span className="ui-awbc__who">
          <b>{name}</b>
          <span>{role}</span>
        </span>
        <span className="ui-awbc__state" data-done={finished ? '' : undefined}>
          {finished ? 'Needs you' : 'Working'}
        </span>
      </div>
      <ol className="ui-awbc__work">
        {shown.map((text, index) => {
          const live = index === 0 && !finished
          return (
            <li key={text} data-live={index === 0 ? '' : undefined}>
              {live ? (
                <i className="ui-awbc__spin" aria-hidden="true" />
              ) : (
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                  <path d="M3 8.5 6.5 12 13 4.5" />
                </svg>
              )}
              <span>{text}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

interface ToolCardProps {
  tool: WorkbenchTool
  /** Where the tool's step is compared with the step running now */
  state: 'ready' | 'working' | 'done'
}

const TOOL_TAG: Record<ToolCardProps['state'], string> = {
  ready: 'Ready',
  working: 'In use',
  done: 'Done',
}

function ToolCard({ tool, state }: ToolCardProps): JSX.Element {
  return (
    <li className="ui-awbc__card ui-awbc__tool" data-state={state}>
      <div className="ui-awbc__head">
        <span className="ui-awbc__avatar">
          <Logo src={tool.logo} size={17} />
        </span>
        <span className="ui-awbc__who">
          <b>{tool.name}</b>
          <span>{tool.access}</span>
        </span>
        <span className="ui-awbc__tag">{TOOL_TAG[state]}</span>
      </div>
      <p key={state === 'done' ? 'after' : 'before'} className="ui-awbc__last">
        {state === 'done' ? tool.after : tool.before}
      </p>
    </li>
  )
}

function toolState(
  tool: WorkbenchTool,
  steps: readonly WorkbenchStep[],
  frame: number,
): ToolCardProps['state'] {
  const own = steps.findIndex(step => step.target === tool.name)
  if (own === frame) return 'working'
  return own !== -1 && own < frame ? 'done' : 'ready'
}

export function AgentWorkbench(props: AgentWorkbenchProps): JSX.Element {
  const { steps, sources, tools } = props
  const { ref, frame } = useScene({ frames: steps.length + 1, frameMs: STEP_MS })
  const target = steps[frame]?.target ?? null
  return (
    <section ref={ref} className="ui-awbc" aria-label={`${props.agent}: ${props.request}`}>
      {/* React 19 hoists this into <head> once, no matter how many instances render */}
      <style href="ui-agent-workbench" precedence="default">
        {AGENT_WORKBENCH_CSS}
      </style>
      <div className="ui-awbc__top">
        <div className="ui-awbc__card">
          <div className="ui-awbc__head">
            <span className="ui-awbc__avatar ui-awbc__avatar--person">
              {props.person.charAt(0)}
            </span>
            <span className="ui-awbc__who">
              <b>{props.person}</b>
            </span>
            {props.aside}
          </div>
          <p className="ui-awbc__message">{props.request}</p>
        </div>
        <Link on={target === 'request'} />
        <AgentCard
          name={props.agent}
          role={props.agentRole}
          steps={steps}
          frame={frame}
          outcome={props.outcome}
        />
        <Link on={target === 'sources'} />
        <div className="ui-awbc__card">
          <b className="ui-awbc__sources-title">{props.sourcesTitle}</b>
          <ul className="ui-awbc__sources" data-on={target === 'sources' ? '' : undefined}>
            {sources.map(source => (
              <li key={source.name}>
                <Logo src={source.logo} size={15} />
                <span>{source.name}</span>
                <small>{source.meta}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Wires tools={tools} target={target} />
      <ul className="ui-awbc__tools">
        {tools.map(tool => (
          <ToolCard key={tool.name} tool={tool} state={toolState(tool, steps, frame)} />
        ))}
      </ul>
    </section>
  )
}
