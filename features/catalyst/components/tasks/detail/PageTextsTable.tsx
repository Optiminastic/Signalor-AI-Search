'use client'

import { useState } from 'react'

import { useAccess } from '@/features/catalyst/components/access/useAccess'
import { Segmented } from '@/features/catalyst/components/backlinks/profile/Segmented'
import {
  crawledTexts,
  fieldOrder,
  savedTexts,
  textsCsv,
  textToUse,
  toChange,
  WORDING,
  type PageTexts,
  type TextField,
} from '@/features/catalyst/components/tasks/detail/page-texts-model'
import { PageTextRow, TEXT_GRID } from '@/features/catalyst/components/tasks/detail/PageTextRow'
import { PagesList } from '@/features/catalyst/components/tasks/detail/TaskPagesTable'
import { WriteTextsBar } from '@/features/catalyst/components/tasks/detail/WriteTextsBar'
import { usePageTexts } from '@/hooks/usePageTexts'

interface PageTextsTableProps {
  pages: string[]
  recId: number | null
  /** The text this action is about; it is shown first. */
  lead: TextField
  evidence: unknown
}

function Columns({ field }: { field: TextField }): JSX.Element {
  return (
    <div className={TEXT_GRID}>
      <span>Page</span>
      <span className="hidden @3xl:block">Current {WORDING[field].one}</span>
      <span className="hidden @3xl:block">Recommended {WORDING[field].one}</span>
    </div>
  )
}

interface TextTabsProps {
  pages: string[]
  texts: PageTexts
  lead: TextField
  value: TextField
  onChange: (field: TextField) => void
}

/** Title, description, heading or keywords, each with how many pages get a new one. */
function TextTabs({ pages, texts, lead, value, onChange }: TextTabsProps): JSX.Element {
  const options = fieldOrder(lead).map(field => {
    const count = toChange(pages, texts, field)
    return { value: field, label: count ? `${WORDING[field].tab} (${count})` : WORDING[field].tab }
  })
  return (
    <div className="overflow-x-auto px-5 pb-3">
      <Segmented options={options} value={value} onChange={onChange} label="Text to fix" />
    </div>
  )
}

/** The pages with the texts each one should use: title, description, heading and keywords. */
export function PageTextsTable(props: PageTextsTableProps): JSX.Element {
  const { pages, recId, lead, evidence } = props
  const [field, setField] = useState<TextField>(lead)
  const locked = useAccess('content') === 'locked'
  const state = usePageTexts({
    pages,
    recId,
    saved: savedTexts(evidence),
    crawled: crawledTexts(evidence),
    allowed: !locked,
  })
  const { texts, isWriting } = state
  const missing = pages.filter(url => texts[url]?.new[lead] === undefined).length
  return (
    <PagesList
      pages={pages}
      top={
        <>
          <WriteTextsBar state={state} missing={missing} locked={locked} />
          <TextTabs pages={pages} texts={texts} lead={lead} value={field} onChange={setField} />
        </>
      }
      columns={<Columns field={field} />}
      csvOf={selected => textsCsv(selected, texts)}
      contentOf={url => (
        <PageTextRow
          url={url}
          field={field}
          current={texts[url]?.now[field]}
          state={texts[url]?.state[field]}
          isLead={field === lead}
          text={textToUse(texts[url], field)}
          isWriting={isWriting}
          onEdit={text => state.edit(url, field, text)}
        />
      )}
    />
  )
}
