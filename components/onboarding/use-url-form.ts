'use client'

import { useState, type FormEvent } from 'react'

import { useSession } from '@/lib/auth-client'
import { createOrganization } from '@/services/onboarding.service'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { hasSiteHost, joinSiteUrl, parseSiteUrlInput, type SiteUrlParts } from './site-url-input'
import { useResumeBrand } from './use-resume-brand'
import { useSiteStack, type SiteStack } from './use-site-stack'

export interface UrlForm {
  parts: SiteUrlParts
  setParts: (parts: SiteUrlParts) => void
  /** What we could tell about the typed site. */
  built: SiteStack
  loading: boolean
  error: string
  /** The address is the brand they already started, so it is reused. */
  resuming: boolean
  submit: (e: FormEvent) => Promise<void>
}

/** The website step: the typed address, and creating the brand from it. */
export function useUrlForm(): UrlForm {
  const { siteUrl, setSiteUrl, setOrgId, setStep, companyName } = useOnboardingWizardStore()
  const { data: session } = useSession()
  const [parts, setParts] = useState(() => parseSiteUrlInput(siteUrl))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const resume = useResumeBrand(hasSiteHost(parts.host), url => setParts(parseSiteUrlInput(url)))
  // Still the brand they started (not edited): reuse it, do not create it again.
  const resuming = resume !== null && joinSiteUrl(parts) === resume.url

  const built = useSiteStack(joinSiteUrl(parts))

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (!hasSiteHost(parts.host)) return
    const url = joinSiteUrl(parts)
    if (resuming) {
      setOrgId(resume.id)
      setSiteUrl(url)
      setStep('profile')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await createOrganization({
        name: companyName,
        url,
        email: session?.user?.email ?? '',
      })
      if (result.brandLimit && resume) {
        setParts(parseSiteUrlInput(resume.url))
        setError(`Your account already has ${resume.name}. Press Continue to analyse it.`)
        return
      }
      if (!result.ok) {
        setError(result.error ?? 'Failed. Please try again.')
        return
      }
      setOrgId(result.orgId ?? null)
      setSiteUrl(url)
      setStep('profile')
    } catch {
      setError('Failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return { parts, setParts, built, loading, error, resuming, submit }
}
