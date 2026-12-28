interface ChangeNoteProps {
  value: number
  /** Word after the number, e.g. "points". */
  unit?: string
}

/** "+3 points" in green, "-2 points" in red, "No change" in grey. */
export function ChangeNote({ value, unit }: ChangeNoteProps): JSX.Element {
  if (value === 0) return <span className="text-[var(--cat-ink-3)]">No change</span>
  const word = unit && Math.abs(value) === 1 ? unit.replace(/s$/, '') : unit
  return (
    <span
      className={`font-semibold tabular-nums ${value > 0 ? 'text-[#1a7f50]' : 'text-[#c23329]'}`}
    >
      {value > 0 ? '+' : '-'}
      {Math.abs(value)}
      {word ? ` ${word}` : ''}
    </span>
  )
}
