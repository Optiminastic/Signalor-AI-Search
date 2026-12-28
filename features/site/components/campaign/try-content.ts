import type { ComponentType } from 'react'

import { AgentVisual } from '@/features/site/components/campaign/visuals/AgentVisual'
import { AnswersVisual } from '@/features/site/components/campaign/visuals/AnswersVisual'
import { FixesVisual } from '@/features/site/components/campaign/visuals/FixesVisual'
import { PromptsVisual } from '@/features/site/components/campaign/visuals/PromptsVisual'
import { SetupVisual } from '@/features/site/components/campaign/visuals/SetupVisual'
import { SourcesVisual } from '@/features/site/components/campaign/visuals/SourcesVisual'
import { AnswerPreview } from '@/features/site/components/home/AnswerPreview'

/** A piece of the product drawn in code with example data, and what it shows. */
export interface Visual {
  Piece: ComponentType
  label: string
}

export interface TryStep {
  title: string
  text: string
  visual: Visual
}

/** The Agent answering a visibility question. */
export const TRY_HERO_VISUAL: Visual = {
  Piece: AgentVisual,
  label:
    'The Signalor agent answering how visible an example brand is in AI search, with a drafted fix to approve',
}

/** The engines named under the /try headline, in this order. */
export const TRY_HERO_ENGINES = ['ChatGPT', 'Perplexity', 'Claude', 'Gemini'] as const

/** One piece per signal card, in the order of SIGNAL_CARDS. */
export const SIGNAL_VISUALS: readonly Visual[] = [
  {
    Piece: PromptsVisual,
    label: 'The questions buyers ask AI, with how often each names the brand',
  },
  { Piece: AnswersVisual, label: 'Which AI engines name the example brand for one question' },
  { Piece: SourcesVisual, label: 'The sites AI cites most, and whether each mentions the brand' },
]

export const TRY_STEPS: readonly TryStep[] = [
  {
    title: 'Create your account and add your website',
    text: 'Sign up, enter your domain, and signalor.ai starts checking how AI engines answer questions about your market.',
    visual: { Piece: SetupVisual, label: 'A website being added and the AI engines being asked' },
  },
  {
    title: 'See what AI engines say about you',
    text: 'Read the answers from ChatGPT, Claude, Gemini, Perplexity and more, with your brand highlighted wherever it is named.',
    visual: { Piece: AnswerPreview, label: 'An AI answer with the example brand highlighted' },
  },
  {
    title: 'Get the fix list and approve the fixes',
    text: 'See the five GEO pillars and what to fix first. signalor.ai re-checks every prompt weekly and drafts the fixes for you to approve.',
    visual: { Piece: FixesVisual, label: 'The five GEO pillar scores and two fixes to approve' },
  },
]

export const SIGNALS_HEADING = 'Your buyers ask AI before they ask you'
export const SIGNALS_TEXT =
  'Every prompt, answer, source and sentiment for your brand, in one place.'
export const STEPS_EYEBROW = 'How it works'
export const STEPS_HEADING = 'From sign-up to a fix list in three steps'
