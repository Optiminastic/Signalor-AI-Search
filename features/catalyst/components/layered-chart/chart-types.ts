export interface ChartSeries {
  name: string
  color: string
  /** Yours: drawn last and a little heavier, so it reads on top. */
  isBrand: boolean
  /** One value per check. */
  values: number[]
}

/** Charts side by side share one hover, so it reads the same day on each. */
export interface ChartHover {
  index: number | null
  onHover: (index: number | null) => void
  /** Click or Enter on a day. */
  onPick?: (index: number) => void
}
