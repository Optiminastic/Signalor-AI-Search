import { cn } from '@/lib/utils'
import type { WizardStep } from '@/stores/useOnboardingWizardStore'

import { PHONE_STEPS, phoneStepNumber } from './phone-steps'

interface StepBarProps {
  step: WizardStep
  /** Dashes on white need a paler track than on the red tint. */
  className?: string
}

/** How far along the person is: one dash per step. */
export function StepBar({ step, className }: StepBarProps): JSX.Element {
  const current = phoneStepNumber(step)
  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div className="flex flex-1 gap-1" aria-hidden>
        {PHONE_STEPS.map((key, i) => (
          <span
            key={key}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors duration-500',
              i < current ? 'bg-primary' : 'bg-[#f0c8c1]',
            )}
          />
        ))}
      </div>
      <span className="text-[13px] text-neutral-600 tabular-nums">
        <span className="sr-only">Step </span>
        {current} of {PHONE_STEPS.length}
      </span>
    </div>
  )
}
