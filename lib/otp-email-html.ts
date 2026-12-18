const OTP_PATTERN = /^\d{4,8}$/

const BRAND_COLOR = '#e04a3d'

interface OtpEmailOptions {
  otp: string
  expiresInMinutes: number
  /** Opens the copy page with the code in the URL fragment. */
  copyUrl: string
}

/** The one-time code is digits only; anything else must never reach the markup. */
function assertOtp(otp: string): void {
  if (!OTP_PATTERN.test(otp)) throw new Error('OTP must be 4 to 8 digits.')
}

/**
 * The link the "Copy code" button opens. The code travels in the URL fragment,
 * which browsers never send to a server, so it stays out of access logs and
 * Referer headers.
 */
export function copyCodeUrl(siteUrl: string, otp: string): string {
  assertOtp(otp)
  return `${siteUrl}/copy-code#${otp}`
}

const SANS = 'Helvetica,Arial,sans-serif'

function codeBox(otp: string): string {
  return `<div style="background:#fafafa;border:1px solid #e5e5e5;border-radius:10px;padding:18px 12px;
                        font-family:'SFMono-Regular',Menlo,Consolas,monospace;font-size:36px;font-weight:700;
                        letter-spacing:10px;color:#111111;text-align:center;user-select:all;-webkit-user-select:all;">${otp}</div>`
}

function copyButton(copyUrl: string): string {
  return `<a href="${copyUrl}"
               style="display:inline-block;background:${BRAND_COLOR};color:#ffffff;text-decoration:none;
                      font-family:${SANS};font-size:15px;font-weight:600;
                      padding:12px 28px;border-radius:8px;">Copy code</a>`
}

function intro(expiresInMinutes: number): string {
  return `<p style="margin:0;font-size:18px;font-weight:700;color:#111111;letter-spacing:-0.2px;">
              Signalor<span style="color:${BRAND_COLOR};">AI</span>
            </p>
            <h1 style="margin:16px 0 0;font-size:22px;line-height:1.3;color:#111111;">Your verification code</h1>
            <p style="margin:10px 0 0;font-size:15px;line-height:1.6;color:#555555;">
              Enter this code to finish signing in. It expires in ${expiresInMinutes} minutes.
            </p>`
}

const SECURITY_NOTE = `<p style="margin:0;font-size:13px;line-height:1.6;color:#777777;">
              If you didn't try to sign in, you can ignore this email. Nobody can sign in without this code.
              SignalorAI will never ask you for it by phone or chat.
            </p>`

/**
 * Table-based, inline-styled sign-in code email. Email clients run no
 * JavaScript, so the button is a link to a page that does the copying; the code
 * box is also `user-select: all` so one tap or double-click selects all of it.
 */
export function otpEmailHtml({ otp, expiresInMinutes, copyUrl }: OtpEmailOptions): string {
  assertOtp(otp)
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Your SignalorAI verification code</title>
  </head>
  <body style="margin:0;padding:0;background:#f5f5f5;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      Your SignalorAI verification code is ${otp}. It expires in ${expiresInMinutes} minutes.
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5f5;">
      <tr><td align="center" style="padding:32px 16px;">
        <table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0"
          style="max-width:480px;width:100%;background:#ffffff;border:1px solid #e5e5e5;border-radius:12px;">
          <tr><td style="padding:32px 36px 0;font-family:${SANS};">
            ${intro(expiresInMinutes)}
          </td></tr>
          <tr><td align="center" style="padding:24px 36px 0;">${codeBox(otp)}</td></tr>
          <tr><td align="center" style="padding:20px 36px 0;">${copyButton(copyUrl)}</td></tr>
          <tr><td style="padding:24px 36px 32px;font-family:${SANS};">
            ${SECURITY_NOTE}
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`
}
