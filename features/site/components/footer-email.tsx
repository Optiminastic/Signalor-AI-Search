import { MailLink } from '@/features/site/components/mail-link'
import { Mail } from '@/lib/icons'

/**
 * The contact address, one click from an email. The "@" sits in its own element so the whole
 * address never appears in the page source: Cloudflare would rewrite it (see MailLink).
 */
export function FooterEmail(): JSX.Element {
  return (
    <MailLink
      user="hello"
      className="text-muted-foreground hover:text-foreground mt-5 inline-flex items-center gap-2 text-sm font-medium transition-colors"
    >
      <Mail size={16} aria-hidden />
      <span>
        hello<span>@</span>signalor.ai
      </span>
    </MailLink>
  )
}
