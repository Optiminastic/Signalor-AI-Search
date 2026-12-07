import type { ReactNode } from 'react'

const labelCls = 'mb-1 block text-[12px] text-ink-2'
const opt = <span className="text-ink-3">(optional)</span>

export const LINK_TYPES = [
  { value: 'guest_post', label: 'Guest post' },
  { value: 'niche_edit', label: 'Niche edit' },
  { value: 'sponsored', label: 'Sponsored post' },
  { value: 'citation', label: 'Citation / listing' },
  { value: 'other', label: 'Other' },
]
const CURRENCIES = ['USD', 'GBP', 'EUR', 'INR']

/**
 * The fields for one domain. ``prefix`` keeps names and ids unique when the
 * vendor form shows several rows. Everything is validated again on the server.
 */
export function BacklinkDomainFields({ prefix = '', skuRequired = false, vendorName }: { prefix?: string; skuRequired?: boolean; vendorName?: string }): ReactNode {
  const id = (k: string): string => `${prefix}${k}`
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
      <div className="col-span-2 md:col-span-3">
        <label htmlFor={id('domain')} className={labelCls}>Domain</label>
        <input id={id('domain')} name={id('domain')} required placeholder="techblog.com" autoComplete="off" spellCheck={false} maxLength={255} className="field" />
      </div>
      <div className="col-span-1 md:col-span-1">
        <label htmlFor={id('link_type')} className={labelCls}>Link type</label>
        <select id={id('link_type')} name={id('link_type')} defaultValue="guest_post" className="field">
          {LINK_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>
      <div className="col-span-1 md:col-span-2">
        <label htmlFor={id('sku')} className={labelCls}>
          {vendorName ? `${vendorName}'s listing ID` : 'Vendor listing ID'} {skuRequired ? null : opt}
        </label>
        <input id={id('sku')} name={id('sku')} required={skuRequired} placeholder="e.g. FJ-88213" autoComplete="off" spellCheck={false} maxLength={120} pattern="[A-Za-z0-9._:\-]+" className="field" />
      </div>

      <div>
        <label htmlFor={id('wholesale')} className={labelCls}>Our cost</label>
        <input id={id('wholesale')} name={id('wholesale')} type="number" required min={0} step="0.01" inputMode="decimal" placeholder="100.00" className="field tabular-nums" />
      </div>
      <div>
        <label htmlFor={id('retail')} className={labelCls}>Customer price</label>
        <input id={id('retail')} name={id('retail')} type="number" required min={0} step="0.01" inputMode="decimal" placeholder="150.00" className="field tabular-nums" />
      </div>
      <div>
        <label htmlFor={id('currency')} className={labelCls}>Currency</label>
        <select id={id('currency')} name={id('currency')} defaultValue="USD" className="field">
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={id('lead_time_days')} className={labelCls}>Delivery (days)</label>
        <input id={id('lead_time_days')} name={id('lead_time_days')} type="number" min={1} max={120} defaultValue={7} className="field tabular-nums" />
      </div>
      <div>
        <label htmlFor={id('domain_authority')} className={labelCls}>DA {opt}</label>
        <input id={id('domain_authority')} name={id('domain_authority')} type="number" min={0} max={100} placeholder="0–100" className="field tabular-nums" />
      </div>
      <div>
        <label htmlFor={id('domain_rank')} className={labelCls}>DR {opt}</label>
        <input id={id('domain_rank')} name={id('domain_rank')} type="number" min={0} max={1000} placeholder="0–1000" className="field tabular-nums" />
      </div>

      <div>
        <label htmlFor={id('monthly_traffic')} className={labelCls}>Traffic/mo {opt}</label>
        <input id={id('monthly_traffic')} name={id('monthly_traffic')} type="number" min={0} placeholder="120000" className="field tabular-nums" />
      </div>
      <div>
        <label htmlFor={id('country')} className={labelCls}>Country {opt}</label>
        <input id={id('country')} name={id('country')} placeholder="US" maxLength={2} pattern="[A-Za-z]{2}" autoComplete="off" className="field uppercase" />
      </div>
      <div className="col-span-2 md:col-span-3">
        <label htmlFor={id('niche_tags')} className={labelCls}>Niches {opt}</label>
        <input id={id('niche_tags')} name={id('niche_tags')} placeholder="tech, saas, startups" autoComplete="off" className="field" />
      </div>
      <label className="col-span-2 flex items-center gap-2 self-end pb-2.5 text-[13px] text-ink md:col-span-1">
        <input type="checkbox" name={id('do_follow')} defaultChecked className="size-4 accent-[var(--color-ink)]" />
        Dofollow
      </label>
    </div>
  )
}
