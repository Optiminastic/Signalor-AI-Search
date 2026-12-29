// What changed between an engine's answers to one prompt: each answer against that engine's
// answer before it. Pure.

import type { EngineRow } from '@/features/catalyst/prompt-performance'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import { rankedPosition } from '@/features/catalyst/rank-position'

export interface AnswerChange {
  key: string
  time: number
  engine: string
  label: string
  /** Follows the engine's name: "moved you up from 2nd to 1st position". */
  text: string
  better: boolean
}

interface Part {
  text: string
  better: boolean
}

/** 1st, 2nd, 3rd, 4th, 11th. */
export function ordinal(n: number): string {
  const teen = n % 100 >= 11 && n % 100 <= 13
  const suffix = teen ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')
  return `${n}${suffix}`
}

function mentionPart(before: PromptEngineResult, now: PromptEngineResult): Part | null {
  const from = rankedPosition(before.position)
  const to = rankedPosition(now.position)
  if (now.mentioned && !before.mentioned) {
    const where = to === null ? '' : `, in ${ordinal(to)} position`
    return { text: `started mentioning you${where}`, better: true }
  }
  if (!now.mentioned && before.mentioned) return { text: 'stopped mentioning you', better: false }
  return from === null || to === null || !now.mentioned ? null : movePart(from, to)
}

function movePart(from: number, to: number): Part | null {
  if (from === to) return null
  const way = to < from ? 'up' : 'down'
  return {
    text: `moved you ${way} from ${ordinal(from)} to ${ordinal(to)} position`,
    better: to < from,
  }
}

function citePart(before: PromptEngineResult, now: PromptEngineResult): Part | null {
  if (now.brandCited === before.brandCited) return null
  return now.brandCited
    ? { text: 'started citing your site', better: true }
    : { text: 'stopped citing your site', better: false }
}

function describe(before: PromptEngineResult, now: PromptEngineResult): Part | null {
  const parts = [mentionPart(before, now), citePart(before, now)].flatMap(p => p ?? [])
  const [first, second] = parts
  if (!first) return null
  if (!second) return first
  const joined = first.better === second.better ? ' and ' : ', but '
  return { text: `${first.text}${joined}${second.text}`, better: first.better }
}

function engineChanges({ engine, label, days }: EngineRow): AnswerChange[] {
  const answered = days.flatMap(d => (d.result ? [{ ...d, result: d.result }] : []))
  return answered.flatMap((day, i) => {
    const before = answered[i - 1]
    const change = before && describe(before.result, day.result)
    return change ? [{ key: day.key, time: day.time, engine, label, ...change }] : []
  })
}

/** Every change, newest first. */
export function answerChanges(rows: EngineRow[]): AnswerChange[] {
  return rows.flatMap(engineChanges).sort((a, b) => b.time - a.time)
}

function names(list: string[]): string {
  const last = list[list.length - 1] ?? ''
  return list.length < 2 ? last : `${list.slice(0, -1).join(', ')} and ${last}`
}

/** "ChatGPT and Claude have not changed." for engines with two answers or more and no change. */
export function unchangedNote(rows: EngineRow[], changes: AnswerChange[]): string {
  const moved = new Set(changes.map(c => c.engine))
  const still = rows.filter(r => r.answers > 1 && !moved.has(r.engine)).map(r => r.label)
  if (still.length === 0) return ''
  return `${names(still)} ${still.length === 1 ? 'has' : 'have'} not changed.`
}

/** True once some engine has two answers to compare. */
export function canCompare(rows: EngineRow[]): boolean {
  return rows.some(r => r.answers > 1)
}
