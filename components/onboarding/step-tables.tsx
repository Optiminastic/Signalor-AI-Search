import Image from 'next/image'
import type { ReactNode } from 'react'

import { ENGINES } from '@/features/site/components/home/engines'
import { HomeTickBar } from '@/features/site/components/home/HomeTickBar'
import { cn } from '@/lib/utils'

type PromptType = 'Organic' | 'Comparison' | 'Brand'

const SAMPLE_PROMPTS: readonly { text: string; type: PromptType }[] = [
  { text: 'Best CRM for a startup with 10 people?', type: 'Organic' },
  { text: 'Acme CRM or Pipeline Co for a small sales team?', type: 'Comparison' },
  { text: 'Which CRM is easiest to set up without IT?', type: 'Organic' },
  { text: 'What does a CRM cost for 10 people?', type: 'Organic' },
  { text: 'Is Northwind a good CRM for startups?', type: 'Brand' },
  { text: 'Good alternatives to Acme CRM?', type: 'Comparison' },
  { text: 'CRM that works with Gmail and Slack?', type: 'Organic' },
  { text: 'Northwind or a spreadsheet for 200 leads?', type: 'Brand' },
  { text: 'Which CRM do founders recommend?', type: 'Organic' },
  { text: 'Dealflow or Pipeline Co for follow-ups?', type: 'Comparison' },
]

const TYPE_LOOK: Record<PromptType, string> = {
  Organic: 'bg-success/10 text-success',
  Comparison: 'bg-warning/10 text-warning',
  Brand: 'bg-info/10 text-info',
}

const CLIENTS: readonly { name: string; site: string; visibility: number; fixes: number }[] = [
  { name: 'Northwind', site: 'northwind.com', visibility: 62, fixes: 2 },
  { name: 'Harbour Foods', site: 'harbourfoods.com', visibility: 48, fixes: 4 },
  { name: 'Brightside Dental', site: 'brightsidedental.com', visibility: 71, fixes: 1 },
  { name: 'Oak & Pine', site: 'oakandpine.com', visibility: 35, fixes: 6 },
  { name: 'Lumen Travel', site: 'lumentravel.com', visibility: 54, fixes: 3 },
  { name: 'Kite Studio', site: 'kitestudio.com', visibility: 29, fixes: 5 },
  { name: 'Fernway Homes', site: 'fernwayhomes.com', visibility: 44, fixes: 2 },
]

interface TableProps {
  heads: readonly string[]
  /** Column widths, the first one takes the rest. */
  columns: string
  children: ReactNode
}

/** A plain table in a card, as the product's own lists look. */
export function Table({ heads, columns, children }: TableProps): JSX.Element {
  return (
    <div className="border-border bg-card overflow-hidden rounded-xl border text-[14px]">
      <div className={cn('text-muted-foreground grid gap-4 px-4 py-3 text-[13px]', columns)}>
        {heads.map(head => (
          <span key={head}>{head}</span>
        ))}
      </div>
      {children}
    </div>
  )
}

export const ROW = 'border-border grid items-center gap-4 border-t px-4 py-3'
const PROMPT_COLUMNS = 'grid-cols-[minmax(0,1fr)_96px_136px]'
const OWN_PROMPT_COLUMNS = 'grid-cols-[minmax(0,1fr)_136px]'
const CLIENT_COLUMNS = 'grid-cols-[minmax(0,1fr)_190px_72px]'

function TypeTag({ type }: { type: PromptType }): JSX.Element {
  return (
    <span
      className={cn('w-fit rounded-md px-2 text-[12.5px] leading-6 font-medium', TYPE_LOOK[type])}
    >
      {type}
    </span>
  )
}

interface PromptTableProps {
  /** The user's own prompts. They carry no type, so that column is left out. */
  prompts?: readonly string[]
}

/** The prompts written for a brand, with the engines each one is put to. */
export function PromptTable({ prompts }: PromptTableProps): JSX.Element {
  const columns = prompts ? OWN_PROMPT_COLUMNS : PROMPT_COLUMNS
  const rows: readonly { text: string; type?: PromptType }[] =
    prompts?.map(text => ({ text })) ?? SAMPLE_PROMPTS
  return (
    <Table
      heads={prompts ? ['Prompt', 'Engines'] : ['Prompt', 'Type', 'Engines']}
      columns={columns}
    >
      {rows.map(prompt => (
        <div key={prompt.text} className={cn(ROW, columns)}>
          <span className="text-foreground truncate">{prompt.text}</span>
          {prompt.type && <TypeTag type={prompt.type} />}
          <span className="flex gap-1.5">
            {ENGINES.map(engine => (
              <Image
                key={engine.name}
                src={engine.logo}
                alt=""
                width={16}
                height={16}
                loading="eager"
                className="size-4"
              />
            ))}
          </span>
        </div>
      ))}
    </Table>
  )
}

/** An agency's clients, each with its visibility and the fixes that wait. */
export function ClientTable(): JSX.Element {
  return (
    <Table heads={['Brand', 'AI visibility', 'Fixes']} columns={CLIENT_COLUMNS}>
      {CLIENTS.map(client => (
        <div key={client.name} className={cn(ROW, CLIENT_COLUMNS)}>
          <span className="flex min-w-0 items-center gap-3">
            <span className="bg-muted text-foreground grid size-8 shrink-0 place-items-center rounded-lg text-[13px] font-semibold">
              {client.name.charAt(0)}
            </span>
            <span className="min-w-0">
              <span className="text-foreground block truncate font-medium">{client.name}</span>
              <span className="text-muted-foreground block truncate text-[12.5px]">
                {client.site}
              </span>
            </span>
          </span>
          <span className="flex items-center gap-2.5">
            <HomeTickBar value={client.visibility} label={`${client.name} visibility`} />
            <span className="text-foreground font-medium tabular-nums">{client.visibility}%</span>
          </span>
          <span className="text-muted-foreground tabular-nums">{client.fixes} ready</span>
        </div>
      ))}
    </Table>
  )
}
