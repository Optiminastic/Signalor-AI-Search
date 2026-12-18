import { useCallback, useEffect, useState } from 'react'

export const RESEND_COOLDOWN_SECONDS = 30

const TICK_MS = 1000

/** Whole seconds until `readyAt`, never negative. Rounds up so 0 means "now". */
export function secondsLeft(readyAt: number, now: number): number {
  return Math.max(0, Math.ceil((readyAt - now) / TICK_MS))
}

interface ResendCooldown {
  /** Seconds before another code may be requested; 0 when it may. */
  remaining: number
  /** Start the wait again, after a new code has been sent. */
  restart: () => void
}

/**
 * Counts down before "Resend code" turns on. It starts running as soon as it
 * mounts, because the code step only opens right after a code was sent.
 */
export function useResendCooldown(seconds = RESEND_COOLDOWN_SECONDS): ResendCooldown {
  const [readyAt, setReadyAt] = useState(() => Date.now() + seconds * TICK_MS)
  const [remaining, setRemaining] = useState(seconds)

  useEffect(() => {
    const tick = (): void => setRemaining(secondsLeft(readyAt, Date.now()))
    tick()
    const id = window.setInterval(tick, TICK_MS)
    return () => window.clearInterval(id)
  }, [readyAt])

  const restart = useCallback(() => setReadyAt(Date.now() + seconds * TICK_MS), [seconds])

  return { remaining, restart }
}
