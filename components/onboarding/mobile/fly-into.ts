import type { CardCell } from './brand-card'

const ROW_MS = 380
const ROW_GAP_MS = 28
/** Never keep the person waiting on the movement, e.g. when the tab is in the background. */
const LIMIT_MS = 900
const LANDED_SCALE = 0.18

function visibleRows(root: HTMLElement): HTMLElement[] {
  const rows = [...root.querySelectorAll<HTMLElement>('[data-fly]')]
  const list = root.querySelector('[data-fly-list]')?.getBoundingClientRect()
  if (!list) return rows
  return rows.filter(row => {
    const box = row.getBoundingClientRect()
    return box.bottom > list.top && box.top < list.bottom
  })
}

/** A copy that floats over the page, so the scrolling list can't cut it off. */
function liftOff(row: HTMLElement, root: HTMLElement): HTMLElement {
  const box = row.getBoundingClientRect()
  const copy = row.cloneNode(true) as HTMLElement
  copy.setAttribute('aria-hidden', 'true')
  Object.assign(copy.style, {
    position: 'fixed',
    zIndex: '30',
    margin: '0',
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    pointerEvents: 'none',
    background: '#fff',
    borderRadius: '12px',
  })
  root.appendChild(copy)
  row.style.visibility = 'hidden'
  return copy
}

/** The page's rows fly up into a cell of the brand card, one after the other. */
export async function flyInto(root: HTMLElement | null, cell: CardCell): Promise<void> {
  const target = root?.querySelector(`[data-cell="${cell}"]`)?.getBoundingClientRect()
  if (!root || !target) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const copies = visibleRows(root).map(row => liftOff(row, root))
  const landings = copies.map((copy, i) => {
    const box = copy.getBoundingClientRect()
    const x = target.left + target.width / 2 - (box.left + box.width / 2)
    const y = target.top + target.height / 2 - (box.top + box.height / 2)
    return copy.animate(
      [
        { transform: 'none', opacity: 1 },
        { opacity: 1, offset: 0.7 },
        { transform: `translate(${x}px, ${y}px) scale(${LANDED_SCALE})`, opacity: 0 },
      ],
      {
        duration: ROW_MS,
        delay: i * ROW_GAP_MS,
        easing: 'cubic-bezier(.5,0,.3,1)',
        fill: 'forwards',
      },
    ).finished
  })
  await Promise.race([
    Promise.allSettled(landings),
    new Promise(resolve => setTimeout(resolve, LIMIT_MS)),
  ])
  copies.forEach(copy => copy.remove())
}
