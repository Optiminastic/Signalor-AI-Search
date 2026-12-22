'use client'

import { useState } from 'react'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { studioErrorMessage, useCreateArticle } from '@/hooks/useContentStudio'
import type { ArticleSettings, ArticleTemplate } from '@/lib/api/content-studio'

import { DialogFooter } from './DialogFooter'
import { Field } from './Field'
import { PromptPicker, type PromptChoice } from './PromptPicker'
import { SaveAsTemplate } from './SaveAsTemplate'
import { INPUT } from './settings-patch'
import { SettingsForm } from './SettingsForm'
import { fillFromPrompts, STARTER_TEMPLATES, suggestStarter } from './starter-templates'
import { TemplateCards } from './TemplateCards'

interface NewArticleDialogProps {
  slug: string
  templates: ArticleTemplate[]
  defaults: ArticleSettings
  onClose: () => void
  onCreated: (id: number) => void
}

type Step = 1 | 2 | 3
const SETUP_HINT =
  'Filled in from your prompts and template. Change anything for this article, then write it.'
const TITLES: Record<Step, string> = { 1: 'Prompts to answer', 2: 'Template', 3: 'Setup' }

function Header({ step }: { step: Step }): JSX.Element {
  return (
    <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">
      New article{' '}
      <span className="font-normal text-[var(--cat-ink-3)]">
        · Step {step} of 3: {TITLES[step]}
      </span>
    </h2>
  )
}

/** The setup for a template key, filled from the chosen prompts. */
export function setupFor(
  key: string,
  input: { defaults: ArticleSettings; saved: ArticleTemplate[]; prompts: string[] },
): ArticleSettings {
  const starter = STARTER_TEMPLATES.find(t => t.key === key)
  const base = starter
    ? starter.apply(input.defaults)
    : (input.saved.find(t => t.id === savedIdOf(key))?.settings ?? input.defaults)
  return fillFromPrompts(base, input.prompts)
}

interface Form {
  step: Step
  setStep: (s: Step) => void
  choice: PromptChoice
  setChoice: (c: PromptChoice) => void
  key: string
  suggested: string
  setTemplateKey: (k: string) => void
  keyword: string
  setKeyword: (k: string) => void
  settings: ArticleSettings
  setSettings: (s: ArticleSettings) => void
  create: ReturnType<typeof useCreateArticle>
  toSetup: () => void
  submit: () => void
  stepOneReady: boolean
}

function savedIdOf(key: string): number | null {
  return key.startsWith('saved-') ? Number(key.slice(6)) : null
}

function useNewArticle(props: NewArticleDialogProps): Form {
  const [step, setStep] = useState<Step>(1)
  const [choice, setChoice] = useState<PromptChoice>({ gapId: null, topic: '', prompts: [] })
  const [templateKey, setTemplateKey] = useState('')
  const [keyword, setKeyword] = useState('')
  const [settings, setSettings] = useState<ArticleSettings>(props.defaults)
  const create = useCreateArticle(props.slug)
  const suggested = suggestStarter(choice.prompts.length ? choice.prompts : [choice.topic])
  const key = templateKey || suggested
  const toSetup = (): void => {
    const saved = props.templates
    setSettings(setupFor(key, { defaults: props.defaults, saved, prompts: choice.prompts }))
    setKeyword(old => old || choice.prompts[0] || '')
    setStep(3)
  }
  const submit = (): void => {
    const body = {
      topic: choice.topic.trim(),
      keyword: keyword.trim(),
      template_id: savedIdOf(key),
      settings,
    }
    const target = { gap_id: choice.gapId, prompts: choice.prompts }
    create.mutate({ ...body, ...target }, { onSuccess: article => props.onCreated(article.id) })
  }
  const stepOneReady = choice.gapId ? choice.prompts.length > 0 : choice.topic.trim().length >= 3
  const state = { step, setStep, choice, setChoice, key, suggested, setTemplateKey }
  return {
    ...state,
    keyword,
    setKeyword,
    settings,
    setSettings,
    create,
    toSetup,
    submit,
    stepOneReady,
  }
}

function StepBody({
  f,
  saved,
  slug,
}: {
  f: Form
  saved: ArticleTemplate[]
  slug: string
}): JSX.Element {
  if (f.step === 1) return <PromptPicker value={f.choice} onChange={f.setChoice} />
  if (f.step === 2)
    return (
      <TemplateCards
        saved={saved}
        value={f.key}
        suggested={f.suggested}
        onChange={f.setTemplateKey}
      />
    )
  return (
    <div className="flex flex-col gap-5">
      <p className="text-[12.5px] text-[var(--cat-ink-2)]">{SETUP_HINT}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Topic">
          <input
            className={INPUT}
            value={f.choice.topic}
            onChange={e => f.setChoice({ ...f.choice, topic: e.target.value })}
          />
        </Field>
        <Field label="Target keyword" hint="Optional.">
          <input className={INPUT} value={f.keyword} onChange={e => f.setKeyword(e.target.value)} />
        </Field>
      </div>
      <SettingsForm settings={f.settings} onChange={f.setSettings} />
      <SaveAsTemplate slug={slug} settings={f.settings} />
    </div>
  )
}

interface Foot {
  label: string
  disabled: boolean
  onCancel: () => void
  onSubmit: () => void
}

function footer(f: Form, onClose: () => void): Foot {
  if (f.step === 1)
    return {
      label: 'Next: template',
      disabled: !f.stepOneReady,
      onCancel: onClose,
      onSubmit: () => f.setStep(2),
    }
  if (f.step === 2)
    return {
      label: 'Next: setup',
      disabled: false,
      onCancel: () => f.setStep(1),
      onSubmit: f.toSetup,
    }
  return {
    label: 'Write article',
    disabled: f.choice.topic.trim().length < 3,
    onCancel: () => f.setStep(2),
    onSubmit: f.submit,
  }
}

/** Prompts to answer, then a template, then the setup filled from both; every field stays editable. */
export function NewArticleDialog(props: NewArticleDialogProps): JSX.Element {
  const f = useNewArticle(props)
  const foot = footer(f, props.onClose)
  return (
    <CenterDialog
      wide
      label="New article"
      onClose={props.onClose}
      header={<Header step={f.step} />}
    >
      <div className="flex flex-col gap-5 px-5 pb-5">
        <StepBody f={f} saved={props.templates} slug={props.slug} />
      </div>
      <DialogFooter
        label={foot.label}
        busy={f.create.isPending}
        error={f.create.isError ? studioErrorMessage(f.create.error) : ''}
        disabled={foot.disabled}
        onCancel={foot.onCancel}
        onSubmit={foot.onSubmit}
      />
    </CenterDialog>
  )
}
