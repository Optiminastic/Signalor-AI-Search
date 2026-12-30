'use client'

// From affectUI (https://www.affectui.com, github.com/flohoeller/affectui).
// MIT License, Copyright (c) 2026 Florian Höller (adfects). Full text in ./LICENSE.
// Changed: colours and font come from our tokens, the per-change popover and its
// keyboard shortcuts are left out, and the button labels can be set.

import { useState } from 'react'

/*
 * Inline Diff - suggested edits shown inside the sentence they change:
 * the old words struck through, the new ones next to them.
 * The footer steps through the suggestions and accepts or rejects them all.
 */

export interface DiffChange {
  del: string
  ins: string
}

/** Plain text, or a suggested replacement. */
export type DiffPart = string | DiffChange

type Verdict = 'pending' | 'accepted' | 'rejected'

export interface InlineDiffProps {
  /** Line above the text saying where the suggestion comes from */
  label: string
  parts: readonly DiffPart[]
  acceptLabel?: string
  rejectLabel?: string
  /** Shown in the footer once everything is accepted, and once everything is rejected */
  acceptedNote?: string
  rejectedNote?: string
  className?: string
}

interface DiffTextProps {
  parts: readonly DiffPart[]
  verdict: Verdict
  /** Which suggestion is in focus, counted among the suggestions only */
  active: number
}

function DiffText({ parts, verdict, active }: DiffTextProps): JSX.Element {
  /** A suggestion's place among the suggestions, leaving the plain text out. */
  const ordinal = (index: number): number =>
    parts.slice(0, index).filter(part => typeof part !== 'string').length
  return (
    <p className="ui-dfc__text">
      {parts.map((part, index) => {
        if (typeof part === 'string') return <span key={index}>{part}</span>
        return (
          <span
            key={index}
            className="ui-dfc__chg"
            data-state={verdict}
            data-active={verdict === 'pending' && ordinal(index) === active ? '' : undefined}
          >
            <del className="ui-dfc__del">{part.del}</del>
            <ins className="ui-dfc__ins">{part.ins}</ins>
          </span>
        )
      })}
    </p>
  )
}

interface StepButtonProps {
  label: string
  path: string
  onClick: () => void
}

function StepButton({ label, path, onClick }: StepButtonProps): JSX.Element {
  return (
    <button type="button" className="ui-dfc__icon" aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  )
}

export function InlineDiff({
  label,
  parts,
  acceptLabel = 'Accept all',
  rejectLabel = 'Reject all',
  acceptedNote = 'All changes accepted',
  rejectedNote = 'All changes rejected',
  className,
}: InlineDiffProps): JSX.Element {
  const [verdict, setVerdict] = useState<Verdict>('pending')
  const [active, setActive] = useState(0)
  const total = parts.filter(part => typeof part !== 'string').length
  const pending = verdict === 'pending'
  const step = (by: number): void => setActive(current => (current + by + total) % total)

  return (
    <div className={['ui-dfc', className].filter(Boolean).join(' ')}>
      {/* React 19 hoists this into <head> once, no matter how many instances render */}
      <style href="ui-inline-diff" precedence="default">
        {css}
      </style>
      <div className="ui-dfc__body">
        <p className="ui-dfc__label">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.75c.3 2.9 1.35 3.95 4.25 4.25-2.9.3-3.95 1.35-4.25 4.25C7.7 7.35 6.65 6.3 3.75 6 6.65 5.7 7.7 4.65 8 1.75Z" />
            <path d="M12.5 10.25c.15 1.25.6 1.7 1.75 1.75-1.15.15-1.6.6-1.75 1.75-.15-1.15-.6-1.6-1.75-1.75 1.15-.05 1.6-.5 1.75-1.75Z" />
          </svg>
          <span>{label}</span>
        </p>
        <DiffText parts={parts} verdict={verdict} active={active} />
      </div>
      <div className="ui-dfc__foot" aria-live="polite">
        <div className="ui-dfc__layer" data-show={pending ? '' : undefined} inert={!pending}>
          <span className="ui-dfc__count">
            <span className="ui-dfc__num">{total}</span>
            <span className="ui-dfc__word">suggestions</span>
          </span>
          <span className="ui-dfc__actions">
            <span className="ui-dfc__nav">
              <StepButton
                label="Previous suggestion"
                path="M10 12.5 5.5 8 10 3.5"
                onClick={() => step(-1)}
              />
              <StepButton
                label="Next suggestion"
                path="M6 3.5 10.5 8 6 12.5"
                onClick={() => step(1)}
              />
            </span>
            <button type="button" className="ui-dfc__btn" onClick={() => setVerdict('rejected')}>
              {rejectLabel}
            </button>
            <button
              type="button"
              className="ui-dfc__btn ui-dfc__btn--primary"
              onClick={() => setVerdict('accepted')}
            >
              {acceptLabel}
            </button>
          </span>
        </div>
        <div className="ui-dfc__layer" data-show={pending ? undefined : ''} inert={pending}>
          <span className="ui-dfc__count ui-dfc__count--done">
            <svg className="ui-dfc__ok" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.75 8.4 6.6 11.1 12.25 5" pathLength="1" />
            </svg>
            {verdict === 'rejected' ? rejectedNote : acceptedNote}
          </span>
          <button type="button" className="ui-dfc__btn" onClick={() => setVerdict('pending')}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5.5 4 2.75 6.75 5.5 9.5" />
              <path d="M3 6.75h6.5a3.75 3.75 0 0 1 0 7.5H7.5" />
            </svg>
            Undo
          </button>
        </div>
      </div>
    </div>
  )
}

const css = `
.ui-dfc {
  --ui-dfc-card: var(--card);
  --ui-dfc-ink: var(--foreground);
  --ui-dfc-text: var(--muted-foreground);
  --ui-dfc-line: var(--border);
  --ui-dfc-fill: color-mix(in srgb, var(--foreground) 6%, transparent);
  --ui-dfc-wash: color-mix(in srgb, var(--foreground) 3%, transparent);
  --ui-dfc-add: color-mix(in srgb, var(--success) 10%, transparent);
  --ui-dfc-add-strong: color-mix(in srgb, var(--success) 18%, transparent);
  --ui-dfc-del: color-mix(in srgb, var(--destructive) 7%, transparent);
  --ui-dfc-del-strong: color-mix(in srgb, var(--destructive) 13%, transparent);
  --ui-dfc-strike: color-mix(in srgb, var(--destructive) 60%, transparent);
  --ui-dfc-shadow: 0 0 0 0.5px var(--border), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --ui-dfc-ease: cubic-bezier(0.22, 1, 0.36, 1);
  position: relative;
  box-sizing: border-box;
  width: 100%;
  max-width: 640px;
  min-width: 0;
  border-radius: 10px;
  background: var(--ui-dfc-card);
  box-shadow: var(--ui-dfc-shadow);
  container: ui-dfc-card / inline-size;
  color: var(--ui-dfc-ink);
  font-size: 13px;
  line-height: 20px;
  text-align: left;
}
.ui-dfc *, .ui-dfc ::before, .ui-dfc ::after { box-sizing: border-box; }
:where(.ui-dfc) button { appearance: none; margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
:where(.ui-dfc) svg { display: block; flex: 0 0 auto; }

.ui-dfc__body { padding: 16px 16px 18px; }
.ui-dfc__label { display: flex; align-items: center; gap: 6px; min-width: 0; margin: 0 0 8px; color: var(--ui-dfc-text); font-size: 12px; line-height: 16px; }
.ui-dfc__label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ui-dfc__label svg { width: 16px; height: 16px; fill: var(--primary); }
.ui-dfc__text { margin: 0; font-size: 14px; line-height: 24px; overflow-wrap: anywhere; }

.ui-dfc__del, .ui-dfc__ins { padding: 1px 2px; border-radius: 4px; -webkit-box-decoration-break: clone; box-decoration-break: clone; font-size: 1em; transition: background-color 360ms ease, color 360ms ease, text-decoration-color 300ms ease, font-size 460ms var(--ui-dfc-ease), padding 460ms var(--ui-dfc-ease), margin 460ms var(--ui-dfc-ease), opacity 300ms ease; }
.ui-dfc__del { background: var(--ui-dfc-del); color: var(--ui-dfc-text); text-decoration: line-through 1px var(--ui-dfc-strike); }
.ui-dfc__ins { margin-left: 3px; background: var(--ui-dfc-add); text-decoration: none; }
.ui-dfc__chg[data-active] .ui-dfc__del { background: var(--ui-dfc-del-strong); }
.ui-dfc__chg[data-active] .ui-dfc__ins { background: var(--ui-dfc-add-strong); }
.ui-dfc__chg[data-state="accepted"] .ui-dfc__del, .ui-dfc__chg[data-state="rejected"] .ui-dfc__ins { font-size: 0; padding: 0; margin: 0; opacity: 0; }
.ui-dfc__chg[data-state="accepted"] .ui-dfc__ins { margin-left: 0; padding-inline: 0; background: transparent; }
.ui-dfc__chg[data-state="rejected"] .ui-dfc__del { padding-inline: 0; background: transparent; color: var(--ui-dfc-ink); text-decoration-color: transparent; }

.ui-dfc__foot { display: grid; align-items: center; min-height: 44px; padding: 8px 8px 8px 16px; border-top: 0.5px solid var(--ui-dfc-line); }
.ui-dfc__layer { grid-area: 1 / 1; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; opacity: 0; visibility: hidden; transform: translateY(4px); filter: blur(2px); transition: opacity 260ms ease, transform 420ms var(--ui-dfc-ease), filter 260ms ease, visibility 0s 420ms; }
.ui-dfc__layer[data-show] { opacity: 1; visibility: inherit; transform: none; filter: none; transition: opacity 320ms ease 80ms, transform 460ms var(--ui-dfc-ease) 80ms, filter 320ms ease 80ms, visibility 0s; }
.ui-dfc__count { display: inline-flex; align-items: center; gap: 8px; color: var(--ui-dfc-text); white-space: nowrap; }
.ui-dfc__count--done { gap: 6px; color: var(--ui-dfc-ink); font-weight: 500; }
.ui-dfc__num { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 6px; border-radius: 5px; background: var(--ui-dfc-fill); color: var(--ui-dfc-ink); font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
.ui-dfc__ok { width: 16px; height: 16px; fill: none; stroke: var(--success); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.ui-dfc__layer[data-show] .ui-dfc__ok { stroke-dashoffset: 0; transition: stroke-dashoffset 360ms ease-out 200ms; }

.ui-dfc__actions { display: inline-flex; align-items: center; gap: 8px; margin-left: auto; }
.ui-dfc__nav { display: inline-flex; gap: 2px; }
.ui-dfc__btn, .ui-dfc__icon { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 28px; border-radius: 6px; font-size: 13px; font-weight: 500; line-height: 20px; white-space: nowrap; transition: background-color 160ms ease, color 160ms ease, transform 160ms var(--ui-dfc-ease); }
.ui-dfc__btn { padding: 0 10px; background: var(--ui-dfc-card); box-shadow: var(--ui-dfc-shadow); }
.ui-dfc__btn:has(svg) { padding: 0 10px 0 8px; }
.ui-dfc__icon { width: 28px; color: var(--ui-dfc-text); }
.ui-dfc__btn svg, .ui-dfc__icon svg { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; }
.ui-dfc__btn svg { color: var(--ui-dfc-text); }
.ui-dfc__btn:hover { background: var(--muted); }
.ui-dfc__icon:hover { background: var(--ui-dfc-wash); color: var(--ui-dfc-ink); }
.ui-dfc__btn--primary { background: linear-gradient(to bottom, #e04a3d, #c53f34); color: var(--primary-foreground); box-shadow: var(--shadow-nav-selected); font-weight: 600; }
.ui-dfc__btn--primary:hover { background: linear-gradient(to bottom, #e04a3d, #c53f34); filter: brightness(1.06); }
.ui-dfc__btn:active, .ui-dfc__icon:active { transform: scale(0.97); }
.ui-dfc__btn:focus-visible, .ui-dfc__icon:focus-visible { outline: 2px solid var(--ui-dfc-ink); outline-offset: 2px; }

@container ui-dfc-card (max-width: 400px) {
  .ui-dfc__word { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
}
@container ui-dfc-card (max-width: 360px) {
  .ui-dfc__nav { display: none; }
  .ui-dfc__body { padding: 14px 14px 16px; }
  .ui-dfc__foot { padding-left: 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .ui-dfc__del, .ui-dfc__ins, .ui-dfc__layer, .ui-dfc__layer[data-show], .ui-dfc__layer[data-show] .ui-dfc__ok, .ui-dfc__btn, .ui-dfc__icon { transition: none; }
}
`
