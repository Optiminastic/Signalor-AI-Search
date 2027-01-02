/** Small helpers for drawing scenes. Positions are in the 375 x 424 picture. */

export function clamp(x: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, x))
}

/** Starts fast, lands softly. */
export function easeOut(x: number): number {
  return 1 - Math.pow(1 - clamp(x), 3)
}

export function easeInOut(x: number): number {
  const t = clamp(x)
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function mix(from: number, to: number, k: number): number {
  return from + (to - from) * k
}

/** The part of x after the decimal point, also for negative x. */
export function cycle(x: number): number {
  return ((x % 1) + 1) % 1
}

/** The same "random" 0 to 1 number for the same i, so a scene always looks alike. */
export function scatter(i: number): number {
  return cycle(Math.sin(i * 127.1) * 43758.5453)
}

interface Look {
  scale?: number
  opacity?: number
  rotate?: number
}

/** Puts an element's centre at x, y. */
export function place(el: HTMLElement, [x, y]: [number, number], look: Look = {}): void {
  const { scale = 1, opacity = 1, rotate = 0 } = look
  el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${rotate}deg) scale(${scale})`
  el.style.opacity = String(opacity)
}

/** The scene's elements marked data-part="name", in order. */
export function parts(root: HTMLElement, name: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-part="${name}"]`))
}
