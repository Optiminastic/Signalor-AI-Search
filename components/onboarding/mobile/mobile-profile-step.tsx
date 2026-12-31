'use client'

import type { ReactNode } from 'react'

import { ChevronRight } from '@/lib/icons'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { BrandLogo } from '../brand-logo'
import { parseCompetitorRows } from '../competitor-rows'
import { parseProductRows } from '../product-rows'
import type { ProfileValues } from '../profile-fields'
import type { ProfileEditor } from '../use-profile-editor'

import { CtaButton } from './cta-button'
import { FlyRow } from './fly-row'
import { ProfileSheet, type ProfileFieldKey } from './profile-sheet'
import { StepBody } from './step-body'
import { WaitingRows } from './waiting-rows'

const LOGOS_SHOWN = 5

interface FactRow {
  field: ProfileFieldKey
  label: string
  value: ReactNode
}

function CompetitorLogos({ value }: { value: string }): JSX.Element | null {
  const rows = parseCompetitorRows(value).filter(row => row.name.trim())
  if (rows.length === 0) return null
  return (
    <span className="mt-1 flex items-center gap-1.5">
      {rows.slice(0, LOGOS_SHOWN).map(row => (
        <BrandLogo key={row.name + row.url} site={row.url} name={row.name} />
      ))}
      <span className="sr-only">{rows.map(row => row.name).join(', ')}</span>
      {rows.length > LOGOS_SHOWN && (
        <span className="pl-0.5 text-[13px] text-neutral-600">+{rows.length - LOGOS_SHOWN}</span>
      )}
    </span>
  )
}

function factRows(values: ProfileValues): FactRow[] {
  const products = parseProductRows(values.products).filter(row => row.name.trim()).length
  return [
    { field: 'summary', label: 'What you do', value: values.summary },
    { field: 'buyers', label: 'Who buys', value: values.buyers },
    {
      field: 'differentiators',
      label: 'What sets you apart',
      value: values.differentiators.split('\n')[0],
    },
    {
      field: 'competitors',
      label: 'Competitors',
      value: values.competitors.trim() ? <CompetitorLogos value={values.competitors} /> : '',
    },
    {
      field: 'products',
      label: 'Products and services',
      value: products > 0 ? `${products} found` : '',
    },
    { field: 'category', label: 'Category', value: values.category },
  ]
}

function Fact({ row, onOpen }: { row: FactRow; onOpen: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 py-2 text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] text-neutral-600">{row.label}</span>
        {row.value ? (
          <span className="text-foreground block truncate text-[15px] font-semibold">
            {row.value}
          </span>
        ) : (
          <span className="text-primary-ink block text-[15px] font-semibold">Add</span>
        )}
      </span>
      <ChevronRight className="size-4.5 shrink-0 text-neutral-500" aria-hidden />
    </button>
  )
}

interface MobileProfileStepProps {
  editor: ProfileEditor
  site: string
  field: ProfileFieldKey | null
  onField: (field: ProfileFieldKey | null) => void
  leaving: boolean
  onNext: () => Promise<void>
}

/** Page 3 on a phone: what we found about the brand, one line per fact. */
export function MobileProfileStep(props: MobileProfileStepProps): JSX.Element {
  const { editor, site, field, onField, leaving, onNext } = props
  const setStep = useOnboardingWizardStore(s => s.setStep)
  const { draft, values, saving, suggesting, error, save } = editor
  const ready = draft.status === 'ready'

  const accept = async (): Promise<void> => {
    if (await save()) await onNext()
  }

  return (
    <StepBody
      title={ready ? 'Check what we found' : 'Brand profile'}
      description={ready ? undefined : `About ${site}`}
      footer={
        <>
          {error && (
            <p role="alert" className="text-destructive pb-2 text-center text-sm">
              {error}
            </p>
          )}
          {ready ? (
            <CtaButton onClick={() => void accept()} busy={saving || suggesting || leaving}>
              {suggesting ? 'Finding competitors…' : 'Looks right'}
            </CtaButton>
          ) : (
            <CtaButton onClick={() => setStep('prompts')} disabled={draft.status === 'reading'}>
              Skip for now
            </CtaButton>
          )}
        </>
      }
    >
      {draft.status === 'reading' && (
        <WaitingRows>
          {`Reading ${site} and its Google results. This takes up to a minute.`}
        </WaitingRows>
      )}
      {draft.status === 'failed' && (
        <p className="py-4 text-[15px] leading-relaxed text-neutral-600">
          We couldn&apos;t build the profile right now. Skip this step; it&apos;s filled in after
          your first analysis and you can edit it under Brand profile.
        </p>
      )}
      {ready &&
        factRows(values).map((row, i) => (
          <FlyRow key={row.field} index={i}>
            <Fact row={row} onOpen={() => onField(row.field)} />
          </FlyRow>
        ))}
      <ProfileSheet field={field} editor={editor} onClose={() => onField(null)} />
    </StepBody>
  )
}
