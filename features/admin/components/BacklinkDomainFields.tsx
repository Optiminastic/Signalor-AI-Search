import type { ReactNode } from 'react'

const labelCls = 'mb-1 block text-[12px] text-ink-2'
const opt = <span className="text-ink-3">(optional)</span>

/** "Link type" is the link's rel attribute. Keep in step with backlink_fields.py. */
export const LINK_RELS = [
  { value: 'follow', label: 'Follow' },
  { value: 'nofollow', label: 'NoFollow' },
  { value: 'sponsored', label: 'Sponsored' },
  { value: 'ugc', label: 'UGC' },
]

export const DOMAIN_TYPES = [
  { value: 'news_media', label: 'News & Media' },
  { value: 'niche_blog', label: 'Niche Blogs' },
  { value: 'business_corporate', label: 'Business & Corporate' },
  { value: 'educational', label: 'Educational (.edu)' },
  { value: 'government', label: 'Government (.gov)' },
  { value: 'research_statistics', label: 'Research & Statistics' },
  { value: 'industry_publication', label: 'Industry Publications' },
  { value: 'business_directory', label: 'Business Directories' },
  { value: 'review_ratings', label: 'Review & Ratings' },
  { value: 'forum_community', label: 'Forums & Communities' },
  { value: 'saas_technology', label: 'SaaS & Technology' },
  { value: 'local_regional', label: 'Local & Regional' },
  { value: 'nonprofit_association', label: 'Nonprofit & Associations' },
  { value: 'ecommerce_retail', label: 'E-commerce & Retail' },
]

export const CURRENCIES = ['USD', 'INR']

/**
 * The fields for one domain. ``prefix`` keeps names and ids unique when the
 * vendor form shows several rows. Everything is validated again on the server.
 * The listing ID only shows for vendors whose orders go through an integration.
 */
/** Current values, when the fields edit an existing domain. */
export type DomainDefaults = Partial<
  Record<
    | 'domain'
    | 'link_rel'
    | 'domain_type'
    | 'domain_authority'
    | 'domain_rank'
    | 'spam_score'
    | 'monthly_traffic'
    | 'country'
    | 'lead_time_days'
    | 'wholesale'
    | 'currency'
    | 'retail'
    | 'niche_tags'
    | 'sku',
    string
  >
>

export function BacklinkDomainFields({
  prefix = '',
  skuRequired = false,
  vendorName,
  defaults = {},
}: {
  prefix?: string
  skuRequired?: boolean
  vendorName?: string
  defaults?: DomainDefaults
}): ReactNode {
  const id = (k: string): string => `${prefix}${k}`
  const d = defaults
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
      <div className="col-span-2 md:col-span-3">
        <label htmlFor={id('domain')} className={labelCls}>
          Domain
        </label>
        <input
          id={id('domain')}
          name={id('domain')}
          defaultValue={d.domain}
          required
          placeholder="techblog.com"
          autoComplete="off"
          spellCheck={false}
          maxLength={255}
          className="field"
        />
      </div>
      <div>
        <label htmlFor={id('link_rel')} className={labelCls}>
          Link type
        </label>
        <select
          id={id('link_rel')}
          name={id('link_rel')}
          defaultValue={d.link_rel ?? 'follow'}
          className="field"
        >
          {LINK_RELS.map(t => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <div className="col-span-1 md:col-span-2">
        <label htmlFor={id('domain_type')} className={labelCls}>
          Domain type
        </label>
        <select
          id={id('domain_type')}
          name={id('domain_type')}
          required
          defaultValue={d.domain_type ?? ''}
          className="field"
        >
          <option value="" disabled>
            Choose…
          </option>
          {DOMAIN_TYPES.map(t => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={id('domain_authority')} className={labelCls}>
          DA
        </label>
        <input
          id={id('domain_authority')}
          name={id('domain_authority')}
          defaultValue={d.domain_authority}
          type="number"
          required
          min={0}
          max={100}
          placeholder="0–100"
          className="field tabular-nums"
        />
      </div>
      <div>
        <label htmlFor={id('domain_rank')} className={labelCls}>
          DR
        </label>
        <input
          id={id('domain_rank')}
          name={id('domain_rank')}
          defaultValue={d.domain_rank}
          type="number"
          required
          min={0}
          max={100}
          placeholder="0–100"
          className="field tabular-nums"
        />
      </div>
      <div>
        <label htmlFor={id('spam_score')} className={labelCls}>
          Spam score
        </label>
        <input
          id={id('spam_score')}
          name={id('spam_score')}
          defaultValue={d.spam_score}
          type="number"
          required
          min={0}
          max={100}
          placeholder="0–100"
          className="field tabular-nums"
        />
      </div>
      <div>
        <label htmlFor={id('monthly_traffic')} className={labelCls}>
          Organic traffic
        </label>
        <input
          id={id('monthly_traffic')}
          name={id('monthly_traffic')}
          defaultValue={d.monthly_traffic}
          type="number"
          required
          min={0}
          placeholder="12000"
          className="field tabular-nums"
        />
      </div>
      <div>
        <label htmlFor={id('country')} className={labelCls}>
          Country {opt}
        </label>
        <input
          id={id('country')}
          name={id('country')}
          defaultValue={d.country}
          placeholder="US"
          maxLength={2}
          pattern="[A-Za-z]{2}"
          autoComplete="off"
          className="field uppercase"
        />
      </div>
      <div>
        <label htmlFor={id('lead_time_days')} className={labelCls}>
          Delivery days {opt}
        </label>
        <input
          id={id('lead_time_days')}
          name={id('lead_time_days')}
          defaultValue={d.lead_time_days}
          type="number"
          min={1}
          max={120}
          placeholder="7"
          className="field tabular-nums"
        />
      </div>

      <div>
        <label htmlFor={id('wholesale')} className={labelCls}>
          Our cost
        </label>
        <input
          id={id('wholesale')}
          name={id('wholesale')}
          defaultValue={d.wholesale}
          type="number"
          required
          min={0}
          step="0.01"
          inputMode="decimal"
          placeholder="100.00"
          className="field tabular-nums"
        />
      </div>
      <div>
        <label htmlFor={id('currency')} className={labelCls}>
          Currency
        </label>
        <select
          id={id('currency')}
          name={id('currency')}
          defaultValue={d.currency ?? 'USD'}
          className="field"
        >
          {CURRENCIES.map(c => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={id('retail')} className={labelCls}>
          Customer price {opt}
        </label>
        <input
          id={id('retail')}
          name={id('retail')}
          defaultValue={d.retail}
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          placeholder="150.00"
          className="field tabular-nums"
        />
      </div>
      <div className="col-span-2 md:col-span-3">
        <label htmlFor={id('niche_tags')} className={labelCls}>
          Niches
        </label>
        <input
          id={id('niche_tags')}
          name={id('niche_tags')}
          defaultValue={d.niche_tags}
          required
          placeholder="real estate, home decor"
          autoComplete="off"
          className="field"
        />
      </div>

      {skuRequired ? (
        <div className="col-span-2">
          <label htmlFor={id('sku')} className={labelCls}>
            {vendorName ? `${vendorName}'s listing ID` : 'Vendor listing ID'}
          </label>
          <input
            id={id('sku')}
            name={id('sku')}
            defaultValue={d.sku}
            required
            placeholder="e.g. FJ-88213"
            autoComplete="off"
            spellCheck={false}
            maxLength={120}
            pattern="[A-Za-z0-9._:\-]+"
            className="field"
          />
        </div>
      ) : null}
      <p className="text-ink-3 col-span-2 text-[12px] md:col-span-6">
        Without a customer price the domain is saved but not shown to customers until it&apos;s
        priced.
      </p>
    </div>
  )
}
