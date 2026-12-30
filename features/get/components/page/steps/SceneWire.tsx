import { cn } from '@/lib/utils'

/** Where three stacked cards meet the wire, down a 100-high box. */
const THIRDS = [16.7, 50, 83.3] as const

interface SceneWireProps {
  /** One wire straight across, one card fanning out to three, or three joining into one. */
  shape?: 'line' | 'fan' | 'join'
}

function pathOf(shape: SceneWireProps['shape'], y: number): string {
  return shape === 'fan' ? `M0 50C50 50 50 ${y} 100 ${y}` : `M0 ${y}C50 ${y} 50 50 100 50`
}

/** The wire between two parts of a scene: across on wide screens, a short drop on phones. */
export function SceneWire({ shape = 'line' }: SceneWireProps): JSX.Element {
  const ends = shape === 'line' ? [50] : THIRDS
  return (
    <div aria-hidden className="relative h-5 @[860px]:h-auto @[860px]:w-14">
      <span className="bg-primary/40 absolute inset-y-0 left-1/2 w-px @[860px]:hidden" />
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="stroke-primary/45 absolute inset-0 hidden size-full fill-none @[860px]:block"
      >
        {ends.map(y => (
          <path key={y} d={pathOf(shape, y)} vectorEffect="non-scaling-stroke" strokeWidth="1.5" />
        ))}
      </svg>
      <Ports side="left" at={shape === 'join' ? THIRDS : [50]} />
      <Ports side="right" at={shape === 'fan' ? THIRDS : [50]} />
    </div>
  )
}

interface PortsProps {
  side: 'left' | 'right'
  at: readonly number[]
}

function Ports({ side, at }: PortsProps): JSX.Element {
  return (
    <>
      {at.map(y => (
        <span
          key={y}
          style={{ top: `${y}%` }}
          className={cn(
            'border-primary bg-card absolute z-10 hidden size-[7px] -translate-y-1/2 rounded-full border-[1.5px] @[860px]:block',
            side === 'left' ? '-left-1' : '-right-1',
          )}
        />
      ))}
    </>
  )
}
