'use client'

import { useState, type FormEvent } from 'react'

import { SiteFavicon } from '@/components/onboarding/site-favicon'
import { hasSiteHost, joinSiteUrl, parseSiteUrlInput } from '@/components/onboarding/site-url-input'
import { useResumeBrand } from '@/components/onboarding/use-resume-brand'
import { useSession } from '@/lib/auth-client'
import { ArrowLeft, ArrowRight, Loader2 } from '@/lib/icons'
import { createOrganization } from '@/services/onboarding.service'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

// Per-platform input placeholder (title/subtitle come from the wizard header).
const PLATFORM_PLACEHOLDER: Record<string, string> = {
  shopify: 'your-store.myshopify.com',
  wordpress: 'yoursite.com',
  webflow: 'yoursite.com',
  framer: 'yoursite.com',
  nextjs: 'yoursite.com',
}
const DEFAULT_PLACEHOLDER = 'yoursite.com'

// The field is a bordered box holding the fixed scheme label and the borderless input.
const FIELD_CLASS =
  'shadow-input flex h-[38px] w-full cursor-text items-center rounded-md border border-neutral-200 ' +
  'bg-white pr-3 pl-9 text-[13px] transition focus-within:border-primary ' +
  'focus-within:ring-[3px] focus-within:ring-primary/20 has-disabled:opacity-60'

/** Step 3: capture the site URL and create the organization. */
export function UrlStep(): JSX.Element {
  const { platform, siteUrl, setSiteUrl, setOrgId, setStep, companyName } =
    useOnboardingWizardStore()
  const { data: session } = useSession()
  const [parts, setParts] = useState(() => parseSiteUrlInput(siteUrl))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const resume = useResumeBrand(hasSiteHost(parts.host), url => setParts(parseSiteUrlInput(url)))
  // Still the brand they started (not edited): reuse it, do not create it again.
  const resuming = resume !== null && joinSiteUrl(parts) === resume.url

  const placeholder = PLATFORM_PLACEHOLDER[platform] ?? DEFAULT_PLACEHOLDER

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
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2">
          <SiteFavicon value={joinSiteUrl(parts)} />
        </span>
        {/* The scheme is a fixed label: it can't be edited or deleted, only replaced by pasting a full address. */}
        <label className={FIELD_CLASS}>
          <span className="shrink-0 text-neutral-400 select-none">{parts.scheme}</span>
          <input
            autoFocus
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            aria-label="Your website address"
            placeholder={placeholder}
            value={parts.host}
            onChange={e => setParts(parseSiteUrlInput(e.target.value, parts.scheme))}
            disabled={loading}
            className="text-foreground placeholder:text-muted-foreground/55 min-w-0 flex-1 bg-transparent outline-none"
          />
        </label>
      </div>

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
          onClick={() => setStep('platform')}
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
