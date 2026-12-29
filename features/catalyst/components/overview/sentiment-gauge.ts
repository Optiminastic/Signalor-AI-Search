/** The sentiment half ring's size and path, shared by the gauge and its loading skeleton. */
const WIDTH = 168
const STROKE = 12
const RADIUS = (WIDTH - STROKE) / 2
const HEIGHT = RADIUS + STROKE
const BASE = HEIGHT - STROKE / 2

export const GAUGE = {
  width: WIDTH,
  height: HEIGHT,
  stroke: STROKE,
  arc: `M${STROKE / 2},${BASE} A${RADIUS},${RADIUS} 0 0 1 ${WIDTH - STROKE / 2},${BASE}`,
} as const
