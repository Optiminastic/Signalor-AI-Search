import { Stagger, StaggerItem } from '@/features/site/components/motion/stagger'

interface StepsPanelProps {
  heading: string
  steps: Array<{ title: string; body: string }>
}

/** Numbered steps as light cards; stacks on phones. */
export function StepsPanel({ heading, steps }: StepsPanelProps): React.JSX.Element {
  return (
    <div>
      <h3 className="text-foreground text-xl font-semibold tracking-tight">{heading}</h3>
      <div className="mt-6">
        <Stagger as="ol" className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <StaggerItem
              as="li"
              key={step.title}
              className="ring-border rounded-xl bg-white p-5 shadow-xs ring-1"
            >
              <span className="bg-primary-strong grid h-9 w-9 place-items-center rounded-full text-sm font-semibold text-white tabular-nums shadow-sm ring-4 ring-white">
                {index + 1}
              </span>
              <p className="text-foreground mt-4 text-[16px] font-semibold">{step.title}</p>
              <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">{step.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </div>
  )
}
