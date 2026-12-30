import { PixelMark } from '@/components/affect-ui/pixel-mark'
import { SignalorMark } from '@/components/SignalorMark'
import { ExampleTag } from '@/features/site/components/home/bento/ExampleTag'

import { PLAN, REQUEST, TEAM } from './scene-data'
import { SceneCard } from './SceneCard'
import { SceneWire } from './SceneWire'

function Team(): JSX.Element {
  return (
    <ul className="grid gap-3 @[860px]:grid-rows-3">
      {TEAM.map(member => (
        <li
          key={member.name}
          className="bg-card border-border flex items-center gap-3.5 rounded-xl border p-4 text-left shadow-xs"
        >
          <span className="border-border text-primary grid size-10 shrink-0 place-items-center rounded-lg border">
            <PixelMark pattern={member.mark} busy />
          </span>
          <span className="min-w-0">
            <span className="text-foreground block text-[14px] font-medium">{member.name}</span>
            <span className="text-muted-foreground block text-[13px] leading-snug">
              {member.task}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Step 3: one line to the Agent, split into three jobs, coming back as a plan. */
export function AskScene(): JSX.Element {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] @[860px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.2fr)_auto_minmax(0,1.1fr)]">
      <SceneCard title="You ask" aside={<ExampleTag />} className="@[860px]:self-center">
        <p className="bg-foreground text-background mt-3 rounded-2xl rounded-br-md px-4 py-3 text-[14.5px] leading-relaxed">
          {REQUEST}
        </p>
        <p className="text-muted-foreground mt-3 flex items-center gap-2 text-[13px]">
          <SignalorMark className="text-primary size-4 shrink-0" />
          The Agent splits the work
        </p>
      </SceneCard>
      <SceneWire shape="fan" />
      <Team />
      <SceneWire shape="join" />
      <SceneCard title="You get a plan" className="@[860px]:self-center">
        <ul className="divide-border mt-2 divide-y">
          {PLAN.map(task => (
            <li
              key={task.title}
              className="flex items-baseline justify-between gap-3 py-3 last:pb-0"
            >
              <span className="text-foreground text-[14px] leading-snug">{task.title}</span>
              <span className="text-muted-foreground shrink-0 text-[12.5px]">{task.when}</span>
            </li>
          ))}
        </ul>
      </SceneCard>
    </div>
  )
}
