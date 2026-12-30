'use client'

import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { useTour } from '../../hooks/useTour'
import { GET_STEPS, type StepId } from '../../steps'

import { FrameHeading, FrameSection } from './Frame'
import { AddScene } from './steps/AddScene'
import { ApproveScene } from './steps/ApproveScene'
import { AskScene } from './steps/AskScene'
import { SeeScene } from './steps/SeeScene'
import { StepTab } from './steps/StepTab'

const STEP_IDS = GET_STEPS.map(step => step.id) as [StepId, ...StepId[]]

const SCENES: Record<StepId, ReactNode> = {
  add: <AddScene />,
  see: <SeeScene />,
  ask: <AskScene />,
  approve: <ApproveScene />,
}

/** The open step's scene. All four share one cell, so the stage never changes height. */
function Stage({ active }: { active: StepId }): JSX.Element {
  return (
    <div className="border-border grid border-t px-3 py-8 sm:px-8 sm:py-12">
      {STEP_IDS.map(id => (
        <div
          key={id}
          inert={id !== active}
          className={cn(
            'col-start-1 row-start-1 flex min-w-0 items-start lg:items-center',
            id === active ? 'animate-showcase-rise motion-reduce:animate-none' : 'invisible',
          )}
        >
          <div className="@container w-full">{SCENES[id]}</div>
        </div>
      ))}
    </div>
  )
}

/** How it works: the steps play by themselves until a visitor picks one. */
export function Steps(): JSX.Element {
  const tour = useTour(STEP_IDS)
  const current = STEP_IDS.indexOf(tour.active)
  return (
    <FrameSection id="how-it-works" labelledBy="get-steps-heading">
      <FrameHeading
        id="get-steps-heading"
        title="From first check to first fix"
        text="Four steps, and your first score takes about a minute."
        className="border-b-0"
      />
      <div {...tour.stage}>
        <ol className="lg:divide-border grid grid-cols-[minmax(0,1fr)] lg:grid-cols-4 lg:divide-x">
          {GET_STEPS.map((step, index) => (
            <StepTab
              key={step.id}
              step={step}
              number={index + 1}
              tour={tour}
              passed={index < current}
            />
          ))}
        </ol>
        <Stage active={tour.active} />
      </div>
    </FrameSection>
  )
}
