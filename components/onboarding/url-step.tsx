'use client'

import { useState, type FormEvent } from 'react'

import { SiteFavicon } from '@/components/onboarding/site-favicon'
import { SiteStackLabel } from '@/components/onboarding/site-stack-label'
import { hasSiteHost, joinSiteUrl, parseSiteUrlInput } from '@/components/onboarding/site-url-input'
import { useResumeBrand } from '@/components/onboarding/use-resume-brand'
import { useSiteStack } from '@/components/onboarding/use-site-stack'
import { useSession } from '@/lib/auth-client'
import { ArrowLeft, ArrowRight, Loader2 } from '@/lib/icons'
import { createOrganization } from '@/services/onboarding.service'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

// The bordered address box.
const BOX_CLASS =
  'shadow-input overflow-hidden rounded-lg border border-neutral-200 bg-white transition ' +
  'focus-within:border-neutral-400'
// The fixed scheme label and the borderless input.
const FIELD_CLASS =
  'flex h-11 w-full cursor-text items-center gap-2.5 px-3 text-sm has-disabled:opacity-60'

/** Step 2: capture the site URL and create the organization. */
export function UrlStep(): JSX.Element {
  const { siteUrl, setSiteUrl, setOrgId, setStep, companyName } = useOnboardingWizardStore()
  const { data: session } = useSession()
  const [parts, setParts] = useState(() => parseSiteUrlInput(siteUrl))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const resume = useResumeBrand(hasSiteHost(parts.host), url => setParts(parseSiteUrlInput(url)))
  // Still the brand they started (not edited): reuse it, do not create it again.
  const resuming = resume !== null && joinSiteUrl(parts) === resume.url

  const built = useSiteStack(joinSiteUrl(parts))

  const handleSubmit = async (e: FormEvent): Promise<void> => {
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* The wizard header already shows the step title/subtitle — no inner heading. */}
      <div className={BOX_CLASS}>
        {/* The scheme is a fixed label: it can't be edited or deleted, only replaced by pasting a full address. */}
        <label className={FIELD_CLASS}>
          <SiteFavicon value={joinSiteUrl(parts)} />
          <span className="flex min-w-0 flex-1">
            <span className="shrink-0 text-neutral-400 select-none">{parts.scheme}</span>
            <input
              autoFocus
              inputMode="url"
              autoCapitalize="none"
              spellCheck={false}
              aria-label="Your website address"
              placeholder="yoursite.com"
              value={parts.host}
              onChange={e => setParts(parseSiteUrlInput(e.target.value, parts.scheme))}
              disabled={loading}
              className="text-foreground placeholder:text-muted-foreground/55 min-w-0 flex-1 bg-transparent outline-none"
            />
          </span>
        </label>
      </div>

      <SiteStackLabel {...built} />

      {resuming && (
        <p className="text-xs font-light text-neutral-500">
          We found the brand you started. Press Continue to pick up where you left off.
        </p>
      )}

      {error && (
        <p className="border-destructive/20 bg-destructive/5 text-destructive rounded-md border px-3 py-2 text-xs font-medium">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setStep('company')}
          className="shadow-input text-foreground flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white text-[13px] font-medium transition hover:bg-neutral-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="submit"
          disabled={loading || !hasSiteHost(parts.host)}
          className="auth-cta-btn flex h-10 flex-[2] items-center justify-center gap-1.5 rounded-md text-[15px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Setting up…
            </>
          ) : (
            <>
              Continue
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  )
}
