// From affectUI (https://www.affectui.com, github.com/flohoeller/affectui).
// MIT License, Copyright (c) 2026 Florian Höller (adfects). Full text in ./LICENSE.

/** Styles of ./agent-workbench. */
export const AGENT_WORKBENCH_CSS = `
.ui-awbc {
  --ui-awbc-fill: color-mix(in srgb, var(--foreground) 3%, var(--card));
  --ui-awbc-wire: color-mix(in srgb, var(--primary) 28%, var(--card));
  --ui-awbc-wash: color-mix(in srgb, var(--primary) 9%, var(--card));
  --ui-awbc-shadow: 0 0 0 0.5px var(--border), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --ui-awbc-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  width: 100%;
  container: ui-awbc / inline-size;
  font-size: 13px;
  line-height: 20px;
  color: var(--muted-foreground);
  text-align: left;
}
:where(.ui-awbc) :where(p, ul, ol) { margin: 0; padding: 0; list-style: none; }
.ui-awbc b { font-weight: 500; color: var(--foreground); }
.ui-awbc img { display: block; flex: 0 0 auto; object-fit: contain; }

.ui-awbc__top { display: grid; grid-template-columns: minmax(0, 1fr) 44px minmax(0, 1.35fr) 44px minmax(0, 1fr); align-items: center; }
.ui-awbc__card { display: grid; align-content: start; gap: 10px; min-width: 0; padding: 12px 14px 14px; border-radius: 12px; background: var(--card); box-shadow: var(--ui-awbc-shadow); transition: box-shadow 300ms ease; }
.ui-awbc__agent[data-busy], .ui-awbc__tool[data-state="working"] { box-shadow: 0 0 0 1px color-mix(in srgb, var(--primary) 45%, transparent), 0 4px 14px -6px rgba(0, 0, 0, 0.1); }

.ui-awbc__head { display: flex; align-items: center; gap: 10px; min-width: 0; }
.ui-awbc__avatar { display: grid; flex: 0 0 auto; place-items: center; width: 30px; height: 30px; border-radius: 8px; box-shadow: var(--ui-awbc-shadow); }
.ui-awbc__avatar--person { border-radius: 50%; background: var(--foreground); color: var(--card); font-weight: 500; }
.ui-awbc__mark { width: 20px; height: 20px; color: var(--primary); }
.ui-awbc__who { display: grid; flex: 1 1 0%; min-width: 0; line-height: 17px; }
.ui-awbc__who > * { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.ui-awbc__who > span { font-size: 12px; }

.ui-awbc__message { padding: 9px 11px; border-radius: 4px 10px 10px; background: var(--ui-awbc-fill); box-shadow: inset 0 0 0 0.5px var(--border); color: var(--foreground); }
.ui-awbc__state, .ui-awbc__tag { flex: 0 0 auto; padding: 0 8px; border-radius: 6px; font-size: 12px; font-weight: 500; line-height: 22px; }
.ui-awbc__state { background: var(--ui-awbc-wash); color: var(--primary-ink); }
.ui-awbc__state[data-done] { background: color-mix(in srgb, var(--warning) 11%, transparent); color: var(--warning); }

.ui-awbc__work { height: 90px; padding: 8px 11px; overflow: hidden; border-radius: 8px; background: var(--ui-awbc-fill); box-shadow: inset 0 0 0 0.5px var(--border); }
.ui-awbc__work > li { display: flex; align-items: center; gap: 9px; height: 25px; animation: ui-awbc-in 320ms var(--ui-awbc-ease) both; }
.ui-awbc__work > li[data-live] { color: var(--foreground); }
.ui-awbc__work > li > span { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.ui-awbc__work svg { flex: 0 0 auto; fill: none; stroke: var(--success); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.ui-awbc__spin { flex: 0 0 auto; width: 12px; height: 12px; border: 1.5px solid var(--ui-awbc-wire); border-top-color: var(--primary); border-radius: 50%; animation: ui-awbc-spin 800ms linear infinite; }

.ui-awbc__sources-title { font-size: 13px; }
.ui-awbc__sources { display: grid; gap: 2px; margin: 0 -6px -4px; }
.ui-awbc__sources > li { display: flex; align-items: center; gap: 8px; min-width: 0; height: 30px; padding: 0 6px; border-radius: 7px; transition: background-color 240ms ease; }
.ui-awbc__sources[data-on] > li { background: var(--ui-awbc-wash); }
.ui-awbc__sources span { flex: 1 1 0%; min-width: 0; overflow: hidden; color: var(--foreground); white-space: nowrap; text-overflow: ellipsis; }
.ui-awbc__sources small { flex: 0 0 auto; font-size: 12px; }

.ui-awbc__link { position: relative; height: 1.5px; background: var(--ui-awbc-wire); }
.ui-awbc__link::before, .ui-awbc__link::after { content: ""; position: absolute; z-index: 1; top: -3px; width: 7.5px; height: 7.5px; border: 1.5px solid var(--ui-awbc-wire); border-radius: 50%; background: var(--card); }
.ui-awbc__link::before { left: -4px; }
.ui-awbc__link::after { right: -4px; }
.ui-awbc__link[data-on], .ui-awbc__link[data-on]::before, .ui-awbc__link[data-on]::after { border-color: var(--primary); }
.ui-awbc__link[data-on] { background: linear-gradient(90deg, var(--ui-awbc-wire) 35%, var(--primary) 50%, var(--ui-awbc-wire) 65%) 0 0 / 300% 100%; animation: ui-awbc-link 1100ms linear infinite; }

.ui-awbc__wires { position: relative; z-index: 1; height: 64px; }
.ui-awbc__wires svg { display: block; overflow: visible; }
.ui-awbc__wires path { fill: none; stroke: var(--ui-awbc-wire); stroke-width: 1.5; }
.ui-awbc__wires circle { fill: var(--card); stroke: var(--ui-awbc-wire); stroke-width: 1.5; }
.ui-awbc__wires [data-on] circle { stroke: var(--primary); }
.ui-awbc__wires .ui-awbc__light { stroke: var(--primary); stroke-width: 2; stroke-linecap: round; stroke-dasharray: 0.22 1.2; filter: drop-shadow(0 0 3px color-mix(in srgb, var(--primary) 60%, transparent)); animation: ui-awbc-light 1100ms cubic-bezier(0.45, 0, 0.3, 1) infinite; }

.ui-awbc__tools { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
.ui-awbc__tools > li { margin: 0 8px; }
.ui-awbc__tools > li:first-child { margin-left: 0; }
.ui-awbc__tools > li:last-child { margin-right: 0; }
.ui-awbc__tag { align-self: start; background: color-mix(in srgb, var(--foreground) 5%, transparent); font-size: 11.5px; line-height: 20px; transition: background-color 240ms ease, color 240ms ease; }
.ui-awbc__tool[data-state="working"] .ui-awbc__tag { background: var(--ui-awbc-wash); color: var(--primary-ink); }
.ui-awbc__tool[data-state="done"] .ui-awbc__tag { background: color-mix(in srgb, var(--success) 10%, transparent); color: var(--success); }
.ui-awbc__last { overflow: hidden; font-size: 12.5px; white-space: nowrap; text-overflow: ellipsis; animation: ui-awbc-in 320ms var(--ui-awbc-ease) both; }
.ui-awbc__tool[data-state="done"] .ui-awbc__last { color: var(--foreground); }

@container ui-awbc (max-width: 760px) {
  .ui-awbc__top { grid-template-columns: minmax(0, 1fr); }
  .ui-awbc__link { justify-self: center; width: 1.5px; height: 20px; }
  .ui-awbc__link::before, .ui-awbc__link::after { display: none; }
  .ui-awbc__link[data-on] { background: var(--primary); animation: none; }
  .ui-awbc__wires { height: 20px; }
  .ui-awbc__wires svg { display: none; }
  .ui-awbc__wires::before { content: ""; position: absolute; left: calc(50% - 0.75px); width: 1.5px; height: 100%; background: var(--ui-awbc-wire); }
  .ui-awbc__tools { grid-auto-flow: row; grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .ui-awbc__tools > li { margin: 0; }
}

@keyframes ui-awbc-spin { 100% { transform: rotate(360deg); } }
@keyframes ui-awbc-in { 0% { opacity: 0; transform: translateY(-6px); } }
@keyframes ui-awbc-link {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}
@keyframes ui-awbc-light {
  0% { stroke-dashoffset: 0.22; }
  100% { stroke-dashoffset: -1; }
}
@media (prefers-reduced-motion: reduce) {
  .ui-awbc *, .ui-awbc *::before, .ui-awbc *::after { animation: none !important; transition: none !important; }
}
`
