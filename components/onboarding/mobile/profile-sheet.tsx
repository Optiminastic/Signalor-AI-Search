import { maxProducts } from '@/lib/api/brand-profile'

import { parseCompetitorRows, serializeCompetitorRows } from '../competitor-rows'
import { MarketSelect } from '../market-select'
import { parseProductRows, serializeProductRows } from '../product-rows'
import { PROFILE_TEXT_FIELDS, ProfileField } from '../profile-field'
import type { ProfileValues } from '../profile-fields'
import type { ProfileEditor } from '../use-profile-editor'

import { BottomSheet } from './bottom-sheet'
import type { TileRow } from './tile-draft'
import { TileSheet, type TileKind } from './tile-sheet'

export type ProfileFieldKey = keyof ProfileValues

const COMPETITORS: TileKind = {
  title: 'Competitors',
  withLogo: true,
  addLabel: 'Add competitor',
  urlLabel: 'Website',
  urlPlaceholder: 'website.com',
}

const PRODUCTS: TileKind = {
  title: 'Products and services',
  withLogo: false,
  addLabel: 'Add product or service',
  urlLabel: 'Page on your website',
  urlPlaceholder: 'yoursite.com/product',
}

function sheetTitle(field: ProfileFieldKey): string {
  if (field === 'markets') return 'Main market'
  return PROFILE_TEXT_FIELDS.find(({ key }) => key === field)?.label ?? ''
}

interface FieldEditorProps {
  field: ProfileFieldKey
  editor: ProfileEditor
}

function FieldEditor({ field, editor }: FieldEditorProps): JSX.Element | null {
  const { values, change, saving } = editor
  const set = (value: string): void => change({ ...values, [field]: value })
  if (field === 'markets')
    return <MarketSelect value={values.markets} disabled={saving} onChange={set} />
  const spec = PROFILE_TEXT_FIELDS.find(({ key }) => key === field)
  if (!spec) return null
  return <ProfileField spec={spec} value={values[field]} disabled={saving} onChange={set} />
}

/** A comma separates name and website in the saved text, so "Acme, Inc." becomes "Acme Inc.". */
function competitorsText(rows: TileRow[]): string {
  return serializeCompetitorRows(rows.map(row => ({ ...row, name: row.name.replace(/,/g, '') })))
}

interface ProfileSheetProps {
  /** The fact being changed, or null when the panel is closed. */
  field: ProfileFieldKey | null
  editor: ProfileEditor
  onClose: () => void
}

/** Changes one fact of the brand profile. Competitors and products are tiles; the rest are fields. */
export function ProfileSheet({ field, editor, onClose }: ProfileSheetProps): JSX.Element {
  const { draft, values, change, suggesting } = editor
  const isField = field !== null && field !== 'competitors' && field !== 'products'
  return (
    <>
      <BottomSheet
        open={isField}
        title={isField ? sheetTitle(field) : ''}
        description="Prompts and every analysis use this."
        onClose={onClose}
      >
        {isField && <FieldEditor field={field} editor={editor} />}
      </BottomSheet>
      <TileSheet
        open={field === 'competitors'}
        kind={COMPETITORS}
        rows={parseCompetitorRows(values.competitors)}
        waiting={suggesting ? 'Finding competitors in this market…' : undefined}
        onChange={rows => change({ ...values, competitors: competitorsText(rows) })}
        onClose={onClose}
      />
      <TileSheet
        open={field === 'products'}
        kind={PRODUCTS}
        rows={parseProductRows(values.products)}
        max={draft.status === 'ready' ? maxProducts(draft.profile) : null}
        onChange={rows => change({ ...values, products: serializeProductRows(rows) })}
        onClose={onClose}
      />
    </>
  )
}
