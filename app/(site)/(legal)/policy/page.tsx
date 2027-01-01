import { MarketingShell } from '@/features/landing/components/MarketingShell'
import type { LegalSection } from '@/features/site/components/legal/legal-page'
import { LegalPage } from '@/features/site/components/legal/legal-page'

const LIST = 'marker:text-primary list-disc space-y-2 pl-5'
const EMAIL = 'legal@optiminastic.com'

const SECTIONS: LegalSection[] = [
  {
    id: 'information-we-collect',
    title: 'Information We Collect',
    body: (
      <>
        <p>We collect the following categories of information:</p>
        <ul className={LIST}>
          <li>
            <strong>Account information:</strong> email address, name, password hash, and
            authentication identifiers (including Google OAuth IDs when you sign in with Google).
          </li>
          <li>
            <strong>Workspace inputs:</strong> URLs you submit for analysis, brand and competitor
            configurations, prompts, and other content you provide.
          </li>
          <li>
            <strong>Integration data:</strong> OAuth tokens and metadata from connected services
            (e.g. Google Analytics 4, Shopify). Tokens are encrypted at rest.
          </li>
          <li>
            <strong>Crawl and analysis output:</strong> page content, schema, scoring results, and
            AI-generated reports we produce on your behalf.
          </li>
          <li>
            <strong>Billing information:</strong> processed by our payment provider (Dodo Payments).
            We store payment, subscription, and invoice identifiers, but do not store full card
            numbers.
          </li>
          <li>
            <strong>Usage and device data:</strong> log data, IP address, browser/device type,
            referrer, and timestamps of your interactions with the Service.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'how-we-use-information',
    title: 'How We Use Information',
    body: (
      <>
        <p>We use the information we collect to:</p>
        <ul className={LIST}>
          <li>Provide, operate, and maintain the Service;</li>
          <li>Run analyses, generate reports, and deliver feature output;</li>
          <li>Authenticate users and protect accounts from unauthorized access;</li>
          <li>Process payments, subscriptions, and referral discounts;</li>
          <li>Communicate with you about the Service, updates, and support requests;</li>
          <li>Improve product performance, troubleshoot issues, and prevent abuse;</li>
          <li>Comply with legal obligations and enforce our terms.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'legal-basis',
    title: 'Legal Basis for Processing (EEA/UK Users)',
    body: (
      <p>
        Where the GDPR or UK GDPR applies, we process personal data on the basis of: performance of
        a contract with you; our legitimate interests in operating and improving the Service; your
        consent (where required, e.g. for certain cookies); and compliance with legal obligations.
      </p>
    ),
  },
  {
    id: 'third-party-services',
    title: 'Third-Party Services and Integrations',
    body: (
      <>
        <p>
          We use trusted third-party services to operate the platform. These providers process data
          only as needed to deliver their part of the Service:
        </p>
        <ul className={LIST}>
          <li>
            <strong>Dodo Payments</strong> &mdash; payment processing, subscriptions, and invoices.
          </li>
          <li>
            <strong>Google</strong> &mdash; OAuth sign-in and Google Analytics 4 (when you connect a
            GA4 property).
          </li>
          <li>
            <strong>Shopify</strong> &mdash; store data when you connect a Shopify integration.
          </li>
          <li>
            <strong>Google Gemini</strong> &mdash; AI processing for entity extraction, AI
            visibility checks, and competitor discovery. We send only the inputs needed to generate
            the requested output.
          </li>
          <li>
            <strong>Hosting and infrastructure providers</strong> &mdash; for compute, storage,
            email delivery, and observability.
          </li>
        </ul>
        <p>
          You may revoke an integration at any time from your account settings. When you disconnect,
          we stop accessing the third party and delete or invalidate the associated tokens.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies and Similar Technologies',
    body: (
      <p>
        We use first-party cookies for authentication (session cookies) and to remember your
        preferences. Limited analytics cookies may be used to understand product usage. With your
        permission, we also use advertising cookies from Google, Reddit and X to measure which of
        our ads lead to visits, sign-ups and purchases. You can accept or reject analytics and
        advertising cookies in the cookie banner. You can also control cookies through your browser
        settings; disabling required cookies may affect functionality such as sign-in.
      </p>
    ),
  },
  {
    id: 'data-retention',
    title: 'Data Retention',
    body: (
      <p>
        We retain personal data for as long as your account is active or as needed to provide the
        Service, comply with legal obligations, resolve disputes, and enforce our agreements.
        Analyzer crawl snapshots and integration data are retained for up to 90 days unless you
        request earlier deletion or your subscription requires a longer retention window.
      </p>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        We use industry-standard safeguards including TLS in transit, encryption at rest for
        sensitive credentials (such as integration OAuth tokens), least-privilege access controls,
        and regular monitoring. No method of transmission or storage is 100% secure; we cannot
        guarantee absolute security.
      </p>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your Rights',
    body: (
      <>
        <p>
          Depending on your location, you may have rights to access, correct, delete, restrict, or
          port your personal data, and to object to or withdraw consent for certain processing.
          California residents have additional rights under the CCPA/CPRA, including the right to
          know what is collected and the right to opt out of certain sharing.
        </p>
        <p>
          To exercise these rights, contact us using the details below. We will respond within the
          timeframe required by applicable law.
        </p>
      </>
    ),
  },
  {
    id: 'international-transfers',
    title: 'International Data Transfers',
    body: (
      <p>
        We and our service providers may process data in countries other than your own. Where
        required, we rely on appropriate transfer mechanisms (such as Standard Contractual Clauses)
        to protect personal data.
      </p>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        The Service is not directed to children under 16, and we do not knowingly collect personal
        data from children. If you believe a child has provided us personal data, please contact us
        so we can delete it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to This Policy',
    body: (
      <p>
        We may update this Privacy Policy from time to time. Material changes will be communicated
        through the Service or by email. Continued use of the Service after a change means you
        accept the updated policy.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        For privacy-related questions, requests, or complaints, contact us at{' '}
        <a
          href={`mailto:${EMAIL}`}
          className="text-primary-ink font-medium underline underline-offset-4"
        >
          {EMAIL}
        </a>
        .
      </p>
    ),
  },
]

export default function PrivacyPolicyPage(): React.JSX.Element {
  return (
    <MarketingShell backdrop>
      <LegalPage
        title="Privacy Policy"
        updated="May 8, 2026"
        intro={
          <p>
            This Privacy Policy explains how Signalor.ai GEO (&ldquo;Signalor.ai&rdquo;,
            &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses, and safeguards information when you
            use our website and services (the &ldquo;Service&rdquo;). By using the Service, you
            agree to the practices described below.
          </p>
        }
        sections={SECTIONS}
        actions={[
          { label: 'Read the plain-language summary', href: '/security' },
          { label: 'Email our team', href: `mailto:${EMAIL}` },
        ]}
        related={[
          {
            href: '/security',
            title: 'Security and privacy',
            description: 'How your data is protected, in plain language.',
          },
          {
            href: '/terms',
            title: 'Terms of service',
            description: 'The rules for using Signalor.ai.',
          },
          {
            href: '/contact',
            title: 'Contact',
            description: 'Questions about your account or your data.',
          },
        ]}
      />
    </MarketingShell>
  )
}
