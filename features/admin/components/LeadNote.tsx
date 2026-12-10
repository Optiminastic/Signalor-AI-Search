import type { ReactNode } from 'react'

/** Long free text from a form (goals, budget), folded until opened. */
export function LeadNote({ label, text }: { label: string; text: string }): ReactNode {
  if (!text.trim()) return <span className="text-ink-3">–</span>
  return (
    <details className="max-w-[320px]">
      <summary className="text-ink-2 cursor-pointer truncate text-[12.5px]">{text}</summary>
      <p className="text-ink mt-1.5 text-[12.5px] whitespace-pre-wrap">
        <span className="sr-only">{label}: </span>
        {text}
      </p>
    </details>
  )
}
