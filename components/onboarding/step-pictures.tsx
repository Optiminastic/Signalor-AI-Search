import type { ReactNode } from 'react'

import { ApprovePicture } from '@/features/get/components/page/ApprovePicture'
import { EnginesPicture } from '@/features/get/components/page/EnginesPicture'
import { JobPicture } from '@/features/get/components/page/JobPicture'
import { AddScene } from '@/features/get/components/page/steps/AddScene'
import { ApproveScene } from '@/features/get/components/page/steps/ApproveScene'
import { AskScene } from '@/features/get/components/page/steps/AskScene'
import { SeeScene } from '@/features/get/components/page/steps/SeeScene'
import { WeekPicture } from '@/features/get/components/page/WeekPicture'
import { Eye, Globe, ListChecks, MessageSquareText, Search, Sparkles } from '@/lib/icons'
import type { WizardStep } from '@/stores/useOnboardingWizardStore'

import { KeywordTable } from './keyword-table'
import { ClientTable, PromptTable } from './step-tables'

type AppIcon = typeof Eye

export interface StepPicture {
  /** The app page the window is open on. */
  page: string
  /** What the step leads to, in one line under the page's title. */
  caption: string
  icon: AppIcon
  /** Which tile of the side menu is lit. */
  tile: number
  picture: ReactNode
}

export type AuthPictureStep =
  | 'account-type'
  | 'org-details'
  | 'create-account'
  | 'welcome-back'
  | 'otp-verify'

const VISIBILITY = { page: 'Visibility', icon: Eye, tile: 0 }
const PROMPTS = { page: 'Prompts', icon: MessageSquareText, tile: 2 }
const AGENT = { page: 'Agent', icon: Sparkles, tile: 3 }
const APPROVALS = { page: 'Approvals', icon: ListChecks, tile: 4 }
const KEYWORDS = { page: 'Keywords', icon: Search, tile: 6 }
const BRAND = { page: 'Brand', icon: Globe, tile: 5 }

export const AUTH_PICTURES: Record<AuthPictureStep, StepPicture> = {
  'account-type': {
    ...AGENT,
    caption: 'Give it a job. It stops when it needs your yes.',
    picture: (
      <>
        <JobPicture />
        <WeekPicture />
      </>
    ),
  },
  'org-details': {
    ...BRAND,
    page: 'Clients',
    caption: 'Every client brand in one place.',
    picture: <ClientTable />,
  },
  'create-account': {
    ...VISIBILITY,
    caption: 'Which AI engines name you, question by question.',
    picture: (
      <>
        <SeeScene />
        <EnginesPicture />
      </>
    ),
  },
  'welcome-back': {
    ...AGENT,
    caption: 'It kept working. Here is what needs you.',
    picture: (
      <>
        <WeekPicture />
        <ApprovePicture />
      </>
    ),
  },
  'otp-verify': {
    ...APPROVALS,
    caption: 'Approve a fix, then watch the answer change.',
    picture: <ApproveScene />,
  },
}

export const WIZARD_PICTURES: Record<WizardStep, StepPicture> = {
  company: {
    ...AGENT,
    caption: 'Meet the team that will work on your brand.',
    picture: <AskScene />,
  },
  url: {
    ...BRAND,
    caption: 'Your address becomes a market and its questions.',
    picture: <AddScene />,
  },
  profile: {
    ...VISIBILITY,
    page: 'Competitors',
    caption: 'You and your rivals, across six AI engines.',
    picture: <EnginesPicture />,
  },
  prompts: {
    ...PROMPTS,
    caption: '10 prompts, checked on six AI engines.',
    picture: <PromptTable />,
  },
  keywords: {
    ...KEYWORDS,
    caption: 'Where you rank on Google, week by week.',
    picture: <KeywordTable />,
  },
  analytics: {
    ...AGENT,
    page: 'Reports',
    caption: 'Each week ends in a report from your own data.',
    picture: (
      <>
        <WeekPicture />
        <SeeScene />
      </>
    ),
  },
  launch: {
    ...VISIBILITY,
    caption: 'Launch, and your first check fills this page.',
    picture: (
      <>
        <EnginesPicture />
        <SeeScene />
      </>
    ),
  },
}
