import type { ReactNode } from 'react'

interface StepHeaderProps {
  title: string
  description: string
  /** Optional button on the right of the title. */
  action?: ReactNode
}

/** Title and one-line description at the top of an onboarding step. */
export function StepHeader({ title, description, action }: StepHeaderProps): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0 space-y-1.5">
        <h1 className="text-foreground text-xl font-semibold tracking-tight">{title}</h1>
        <p className="text-[13px] leading-relaxed font-light text-neutral-400">{description}</p>
      </div>
      {action}
    </div>
  )
}
