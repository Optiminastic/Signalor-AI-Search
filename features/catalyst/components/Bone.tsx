import type { CSSProperties } from 'react'

interface BoneProps {
  /** Size and shape, e.g. "h-3 w-24". */
  className: string
  style?: CSSProperties
  /** On the grey page instead of a white card: a stronger grey, so it still shows. */
  onPage?: boolean
}

/** One grey block of a loading skeleton, standing where a word, number or picture will be. */
export function Bone({ className, style, onPage = false }: BoneProps): JSX.Element {
  return (
    <span
      aria-hidden
      style={style}
      className={`block shrink-0 animate-pulse rounded motion-reduce:animate-none ${onPage ? 'bg-[var(--cat-track)]' : 'bg-[var(--cat-hover)]'} ${className}`}
    />
  )
}
