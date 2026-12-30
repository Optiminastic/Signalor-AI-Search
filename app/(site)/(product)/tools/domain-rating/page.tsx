'use client'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { DomainRatingInline } from '@/features/site/components/tools/domain-rating-inline'
import { ToolPage } from '@/features/site/components/tools/tool-page'
import { DOMAIN_RATING_FAQ } from '@/features/site/lib/tool-faqs'

export default function DomainRatingToolPage() {
  return (
    <MarketingShell backdrop>
      <p className="sr-only">
        The signalor.ai Domain Rating checker is a free tool that scores any website&rsquo;s
        authority on a 0&ndash;100 Domain Rating (DR) scale. Enter a domain and the checker returns
        its DR, worked out from DataForSEO&rsquo;s backlink index. Domain Rating reflects the
        strength of the sites linking to a domain, an important off-page signal that AI engines and
        search engines weigh when deciding which sources to trust and cite. Results are instant with
        no account required.
      </p>
      <ToolPage
        faq={DOMAIN_RATING_FAQ}
        theme="blue"
        eyebrow="[ free tool · domain rating ]"
        title="Check the authority of"
        titleAccent="any domain"
        description="Enter a domain and we'll return its Domain Rating (0-100), free, no sign-up."
        secondaryDescription="The checker returns a 0-100 Domain Rating worked out from DataForSEO's backlink index. Domain Rating reflects how authoritative the sites linking to a domain are, an off-page signal search and AI engines weigh when choosing sources to cite."
        form={<DomainRatingInline />}
        features={[
          {
            title: 'Domain Rating (DR)',
            description:
              "A 0-100 score of a domain's authority, the strength of the sites linking to it.",
          },
          {
            title: 'Real backlink data',
            description:
              "DR comes from DataForSEO's backlink index, alongside the domain's referring domains.",
          },
          {
            title: 'Instant results',
            description: 'Enter a domain and get its DR in seconds, no account or setup.',
          },
          { title: 'Free', description: 'Check domains free, without an account.' },
        ]}
      />
    </MarketingShell>
  )
}
