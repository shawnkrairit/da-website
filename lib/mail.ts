import nodemailer, { type Transporter } from 'nodemailer'

/**
 * The one place an email leaves the app, through ONE mail service:
 *
 * - Resend, over its web API (HTTPS): set RESEND_API_KEY. This is the one for the hosted site, because DigitalOcean
 *   blocks the usual mail ports (25, 465, 587) and never this one. dejudom.com must be verified in Resend first.
 * - or any mail server over SMTP (Microsoft 365, Google Workspace, Amazon SES): set SMTP_HOST, SMTP_PORT (587, or 465
 *   for a direct TLS connection), SMTP_USER and SMTP_PASS.
 *
 * Then EMAIL_SENDING=on. Emails come from the address set on "Who gets emails" in the back office (or SMTP_FROM), with
 * the firm's name beside it. Until then every email is written to the enquiry's email log as "not sent", with what it
 * would have said, and the back office shows it.
 */
/** `from`: the address set on "Who gets emails" (empty until it is set) */
export type Mail = { to: string[]; cc?: string[]; from?: string; subject: string; text: string; replyTo?: string }
export type MailResult = { status: 'sent' | 'not-sent' | 'failed'; detail: string }

/** Which service sends, for the back office: Resend wins when both are set */
export const mailService = (): 'Resend' | 'SMTP' | null => (process.env.RESEND_API_KEY ? 'Resend' : process.env.SMTP_HOST ? 'SMTP' : null)

/** On only when switched on and a service is named: the back office shows the same. */
export const mailReady = () => process.env.EMAIL_SENDING === 'on' && mailService() !== null

/** The name inboxes show beside the address, unless the address already carries one */
const named = (from: string) => (from.includes('<') ? from : `"Dej-Udom & Associates" <${from}>`)
const short = (e: unknown) => (e instanceof Error ? e.message : String(e ?? 'unknown error')).slice(0, 200)

async function viaResend(key: string, mail: Mail, from: string): Promise<MailResult> {
    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: mail.to, ...(mail.cc?.length ? { cc: mail.cc } : {}), ...(mail.replyTo ? { reply_to: mail.replyTo } : {}), subject: mail.subject, text: mail.text }),
        signal: AbortSignal.timeout(15_000),
    })
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string }
    if (res.ok && body.id) return { status: 'sent', detail: `Sent by Resend (${body.id})` }
    return { status: 'failed', detail: `Resend did not take it (${res.status}): ${short(body.message ?? res.statusText)}` }
}

let transport: Transporter | undefined
const smtp = (host: string) => {
    const { SMTP_USER: user, SMTP_PASS: pass } = process.env
    const port = Number(process.env.SMTP_PORT || 587)
    // a sign-in is only ever sent over an encrypted connection
    transport ??= nodemailer.createTransport({ host, port, secure: port === 465, requireTLS: !!user && port !== 465, ...(user && pass ? { auth: { user, pass } } : {}) })
    return transport
}

export async function sendMail(mail: Mail): Promise<MailResult> {
    if (process.env.EMAIL_SENDING !== 'on') return { status: 'not-sent', detail: 'No email service is connected yet' }
    const { RESEND_API_KEY: key, SMTP_HOST: host } = process.env
    if (!key && !host) return { status: 'failed', detail: 'EMAIL_SENDING is on but no email service is set (RESEND_API_KEY or SMTP_HOST)' }
    const address = mail.from || process.env.SMTP_FROM
    if (!address) return { status: 'failed', detail: 'No address to send from: set one on "Who gets emails", or SMTP_FROM' }
    const from = named(address)
    try {
        if (key) return await viaResend(key, mail, from)
        const info = await smtp(host!).sendMail({ from, to: mail.to, cc: mail.cc, replyTo: mail.replyTo, subject: mail.subject, text: mail.text })
        return { status: 'sent', detail: `Sent by the mail server (${info.messageId})` }
    } catch (e) {
        return { status: 'failed', detail: `The email service did not take it: ${short(e)}` }
    }
}
