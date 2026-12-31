import { cn } from '@/lib/utils'

import { ROW, Table } from './step-tables'

interface SampleKeyword {
  text: string
  position: number
  /** Places gained since last week. */
  gained: number
}

const SAMPLE_KEYWORDS: readonly SampleKeyword[] = [
  { text: 'crm for startups', position: 4, gained: 3 },
  { text: 'simple crm', position: 7, gained: 2 },
  { text: 'crm with email automation', position: 5, gained: 4 },
  { text: 'crm for small sales teams', position: 3, gained: 1 },
  { text: 'crm pricing', position: 11, gained: 6 },
  { text: 'sales pipeline software', position: 9, gained: 0 },
  { text: 'crm that works with gmail', position: 6, gained: 2 },
  { text: 'lead tracking app', position: 14, gained: 5 },
]

const COLUMNS = 'grid-cols-[minmax(0,1fr)_44px_44px]'

/** The Google searches a brand tracks, with where it ranks and what it gained. */
export function KeywordTable(): JSX.Element {
  return (
    <Table heads={['Keyword', 'Rank', 'Week']} columns={COLUMNS}>
      {SAMPLE_KEYWORDS.map(keyword => (
        <div key={keyword.text} className={cn(ROW, COLUMNS, 'tabular-nums')}>
          <span className="text-foreground truncate">{keyword.text}</span>
          <span className="text-foreground font-medium">#{keyword.position}</span>
          <span className={keyword.gained ? 'text-success' : 'text-muted-foreground'}>
            {keyword.gained ? `+${keyword.gained}` : 'Same'}
          </span>
        </div>
      ))}
    </Table>
  )
}
