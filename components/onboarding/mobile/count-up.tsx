'use client'

import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

const COUNT_SECONDS = 0.6

/** A number that counts from what it showed before to its new value. */
export function CountUp({ value }: { value: number }): JSX.Element {
  const still = useReducedMotion() ?? false
  const [shown, setShown] = useState(still ? value : 0)
  const from = useRef(shown)

  useEffect(() => {
    if (still) {
      from.current = value
      setShown(value)
      return
    }
    const run = animate(from.current, value, {
      duration: COUNT_SECONDS,
      ease: 'easeOut',
      onUpdate: latest => {
        from.current = latest
        setShown(Math.round(latest))
      },
    })
    return () => run.stop()
  }, [value, still])

  return <>{shown}</>
}
