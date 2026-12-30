'use client'

// From affectUI (https://www.affectui.com, github.com/flohoeller/affectui).
// MIT License, Copyright (c) 2026 Florian Höller (adfects). Full text in ./LICENSE.
// Changed: colours and font come from our tokens, voters carry logos, one answer can be
// marked as ours, and the vote plays on scroll instead of in rounds.

import type { ReactNode } from 'react'

import { useElementSize } from '@/hooks/useElementSize'
import { useScene } from '@/hooks/useScene'

/*
 * Agent Consensus - several voters on the left, the answers they can pick on the right.
 * Each vote draws a line across and adds a bar to the answer it lands on.
 */

export interface ConsensusVoter {
  name: string
  logo: string
  /** Name of the answer it picks */
  pick: string
}

export interface ConsensusOption {
  name: string
  /** The answer the scene is about: its votes are drawn in the brand colour */
  ours?: boolean
}

export interface AgentConsensusProps {
  title: string
  question: string
  voters: readonly ConsensusVoter[]
  options: readonly ConsensusOption[]
  aside?: ReactNode
}

const VOTE_MS = 650
const VOTER_HEIGHT = 32
const VOTER_GAP = 6
const OPTION_HEIGHT = 50

interface Point {
  y: number
}

function voterCentre(index: number): Point {
  return { y: index * (VOTER_HEIGHT + VOTER_GAP) + VOTER_HEIGHT / 2 }
}

function stageHeight(voters: number): number {
  return voters * (VOTER_HEIGHT + VOTER_GAP) - VOTER_GAP
}

/** Answers are spread evenly over the same height as the voters. */
function optionCentre(index: number, count: number, height: number): Point {
  const free = height - OPTION_HEIGHT
  return { y: OPTION_HEIGHT / 2 + (count > 1 ? (free * index) / (count - 1) : free / 2) }
}

interface LinesProps {
  voters: readonly ConsensusVoter[]
  options: readonly ConsensusOption[]
  cast: number
  height: number
}

function Lines({ voters, options, cast, height }: LinesProps): JSX.Element {
  const [ref, { width }] = useElementSize<HTMLDivElement>()
  return (
    <div ref={ref} className="ui-cnsc__lines" aria-hidden="true">
      {width > 0 && (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {voters.slice(0, cast).map((voter, index) => {
            const target = options.findIndex(option => option.name === voter.pick)
            const from = voterCentre(index).y
            const to = optionCentre(target, options.length, height).y
            const path = `M0 ${from}C${width / 2} ${from} ${width / 2} ${to} ${width} ${to}`
            const ours = options[target]?.ours ? '' : undefined
            return (
              <g key={voter.name} data-ours={ours}>
                <path className="ui-cnsc__line" d={path} pathLength="1" />
                <path className="ui-cnsc__spark" d={path} pathLength="1" />
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}

interface OptionProps {
  option: ConsensusOption
  votes: number
  total: number
}

function Option({ option, votes, total }: OptionProps): JSX.Element {
  return (
    <li
      className="ui-cnsc__option"
      data-ours={option.ours ? '' : undefined}
      data-off={votes ? undefined : ''}
    >
      <span className="ui-cnsc__inlet" aria-hidden="true" />
      <span className="ui-cnsc__label">
        {option.name}
        {option.ours && <span className="ui-cnsc__badge">You</span>}
      </span>
      <span className="ui-cnsc__votes">
        <span className="ui-cnsc__dots" aria-hidden="true">
          {Array.from({ length: total }, (_, index) => (
            <i key={index} data-on={index < votes ? '' : undefined} />
          ))}
        </span>
        {votes} of {total}
      </span>
    </li>
  )
}

export function AgentConsensus({
  title,
  question,
  voters,
  options,
  aside,
}: AgentConsensusProps): JSX.Element {
  const { ref, frame } = useScene({ frames: voters.length + 1, frameMs: VOTE_MS })
  const cast = frame
  const height = stageHeight(voters.length)
  return (
    <section ref={ref} className="ui-cnsc" aria-label={`${title}: ${question}`}>
      {/* React 19 hoists this into <head> once, no matter how many instances render */}
      <style href="ui-agent-consensus" precedence="default">
        {css}
      </style>
      <header className="ui-cnsc__head">
        <span className="ui-cnsc__title">{title}</span>
        <span className="ui-cnsc__question">{question}</span>
        {aside}
      </header>
      <div className="ui-cnsc__stage" style={{ height }}>
        <ul className="ui-cnsc__voters">
          {voters.map((voter, index) => (
            <li
              key={voter.name}
              className="ui-cnsc__voter"
              data-thinking={index >= cast ? '' : undefined}
              data-ours={options.find(option => option.name === voter.pick)?.ours ? '' : undefined}
            >
              {}
              <img src={voter.logo} alt="" width={16} height={16} />
              <span className="ui-cnsc__name">{voter.name}</span>
              <span className="ui-cnsc__sr"> picks {voter.pick}</span>
              <span className="ui-cnsc__port" aria-hidden="true" />
            </li>
          ))}
        </ul>
        <Lines voters={voters} options={options} cast={cast} height={height} />
        <ul className="ui-cnsc__options">
          {options.map(option => (
            <Option
              key={option.name}
              option={option}
              votes={voters.slice(0, cast).filter(voter => voter.pick === option.name).length}
              total={voters.length}
            />
          ))}
        </ul>
      </div>
    </section>
  )
}

const css = `
.ui-cnsc {
  --ui-cnsc-other: color-mix(in srgb, var(--foreground) 24%, var(--card));
  --ui-cnsc-shadow: 0 0 0 0.5px var(--border), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --ui-cnsc-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  position: relative;
  width: 100%;
  border-radius: 12px;
  background: var(--card);
  box-shadow: var(--ui-cnsc-shadow);
  container: ui-cnsc / inline-size;
  font-size: 13px;
  line-height: 20px;
  color: var(--muted-foreground);
  text-align: left;
}
.ui-cnsc ul { margin: 0; padding: 0; list-style: none; }
.ui-cnsc__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ui-cnsc__head { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 12px 16px 0; }
.ui-cnsc__title { flex: 0 0 auto; color: var(--foreground); font-weight: 500; }
.ui-cnsc__question { flex: 1 1 0; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

.ui-cnsc__stage { display: grid; grid-template-columns: 136px minmax(0, 1fr) 168px; margin: 14px 16px 18px; }
.ui-cnsc__voters { display: grid; align-content: start; gap: ${VOTER_GAP}px; }
.ui-cnsc__voter { position: relative; display: flex; align-items: center; gap: 8px; min-width: 0; height: ${VOTER_HEIGHT}px; padding: 0 12px 0 10px; border-radius: 9px; background: var(--muted); }
.ui-cnsc__voter > img { flex: 0 0 auto; width: 16px; height: 16px; transition: opacity 300ms ease; }
.ui-cnsc__name { min-width: 0; overflow: hidden; color: var(--foreground); font-weight: 500; white-space: nowrap; text-overflow: ellipsis; transition: color 300ms ease; }
.ui-cnsc__voter[data-thinking] > img { opacity: 0.45; }
.ui-cnsc__voter[data-thinking] .ui-cnsc__name { color: var(--muted-foreground); }
.ui-cnsc__port { position: absolute; top: 50%; right: -3px; width: 7px; height: 7px; margin-top: -3.5px; border-radius: 50%; background: var(--ui-cnsc-other); box-shadow: 0 0 0 1.5px var(--card); transition: transform 300ms var(--ui-cnsc-ease), opacity 300ms ease; }
.ui-cnsc__voter[data-ours] .ui-cnsc__port { background: var(--primary); }
.ui-cnsc__voter[data-thinking] .ui-cnsc__port { transform: scale(0.5); opacity: 0.35; }

.ui-cnsc__lines { min-width: 0; }
.ui-cnsc__lines svg { display: block; overflow: visible; }
.ui-cnsc__lines path { fill: none; stroke: var(--ui-cnsc-other); stroke-linecap: round; }
.ui-cnsc__lines [data-ours] path { stroke: var(--primary); }
.ui-cnsc__line { stroke-width: 1.5; stroke-dasharray: 1 2; animation: ui-cnsc-draw 620ms cubic-bezier(0.65, 0, 0.35, 1) both; }
.ui-cnsc__spark { stroke-width: 3; stroke-dasharray: 0.14 3; filter: drop-shadow(0 0 3px color-mix(in srgb, var(--primary) 50%, transparent)); animation: ui-cnsc-spark 780ms cubic-bezier(0.65, 0, 0.35, 1) both; }

.ui-cnsc__options { display: flex; flex-direction: column; justify-content: space-between; }
.ui-cnsc__option { position: relative; display: grid; align-content: center; gap: 1px; height: ${OPTION_HEIGHT}px; padding: 0 12px 0 14px; border-radius: 11px; background: var(--card); box-shadow: var(--ui-cnsc-shadow); transition: opacity 300ms ease, box-shadow 300ms ease, background-color 300ms ease; }
.ui-cnsc__option[data-off] { opacity: 0.6; }
.ui-cnsc__option[data-ours]:not([data-off]) { background: color-mix(in srgb, var(--primary) 5%, var(--card)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--primary) 45%, transparent); }
.ui-cnsc__inlet { position: absolute; top: 50%; left: -3.5px; width: 7px; height: 7px; margin-top: -3.5px; border-radius: 50%; background: var(--ui-cnsc-other); box-shadow: 0 0 0 1.5px var(--card); }
.ui-cnsc__option[data-ours] .ui-cnsc__inlet { background: var(--primary); }
.ui-cnsc__label { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--foreground); font-weight: 500; white-space: nowrap; }
.ui-cnsc__badge { padding: 0 6px; border-radius: 5px; background: var(--primary-strong); color: var(--primary-foreground); font-size: 10.5px; line-height: 16px; }
.ui-cnsc__votes { display: flex; align-items: center; gap: 7px; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.ui-cnsc__dots { display: flex; gap: 2px; }
.ui-cnsc__dots > i { width: 3px; height: 11px; border-radius: 1px; background: color-mix(in srgb, var(--foreground) 10%, transparent); transition: background-color 300ms ease 380ms; }
.ui-cnsc__dots > i[data-on] { background: color-mix(in srgb, var(--foreground) 45%, transparent); }
.ui-cnsc__option[data-ours] .ui-cnsc__dots > i[data-on] { background: var(--primary); }

@container ui-cnsc (max-width: 420px) {
  .ui-cnsc__title { display: none; }
  .ui-cnsc__stage { grid-template-columns: 112px minmax(0, 1fr) 138px; margin-inline: 12px; }
  .ui-cnsc__option { padding: 0 8px 0 12px; }
}

@keyframes ui-cnsc-draw {
  0% { stroke-dashoffset: 1; }
  100% { stroke-dashoffset: 0; }
}
@keyframes ui-cnsc-spark {
  0% { stroke-dashoffset: 0.14; }
  100% { stroke-dashoffset: -1.05; }
}
@media (prefers-reduced-motion: reduce) {
  .ui-cnsc__line { animation: none; }
  .ui-cnsc__spark { display: none; }
}
`
