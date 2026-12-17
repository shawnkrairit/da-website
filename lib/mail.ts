import nodemailer, { type Transporter } from 'nodemailer'

/**
 * The one place an email leaves the app. It sends through ONE mail service over SMTP, which Microsoft 365, Google
 * Workspace, Amazon SES and Resend all offer: set SMTP_HOST, SMTP_PORT (587, or 465 for a direct TLS connection),
 * SMTP_USER and SMTP_PASS, then EMAIL_SENDING=on. Send from an address on dejudom.com that the firm's IT has set up
 * for this service (SPF and DKIM), set on "Who gets emails" in the back office, or SMTP_FROM.
 *
 * Until then every email is written to the enquiry's email log as "not sent", with what it would have said, and
 * the back office shows it.
 */
/** `from`: the address set on "Who gets emails" (empty until IT sets one up) */
export type Mail = { to: string[]; cc?: string[]; from?: string; subject: string; text: string; replyTo?: string }
export type MailResult = { status: 'sent' | 'not-sent' | 'failed'; detail: string }

/** On only when switched on and a mail server is named: the back office shows the same. */
export const mailReady = () => process.env.EMAIL_SENDING === 'on' && !!process.env.SMTP_HOST

let transport: Transporter | undefined
const smtp = () => {
    const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass } = process.env
    if (!host) return null
    const port = Number(process.env.SMTP_PORT || 587)
    // a sign-in is only ever sent over an encrypted connection
    transport ??= nodemailer.createTransport({ host, port, secure: port === 465, requireTLS: !!user && port !== 465, ...(user && pass ? { auth: { user, pass } } : {}) })
    return transport
}

export async function sendMail(mail: Mail): Promise<MailResult> {
    if (process.env.EMAIL_SENDING !== 'on') return { status: 'not-sent', detail: 'No email service is connected yet' }
    const service = smtp()
    if (!service) return { status: 'failed', detail: 'EMAIL_SENDING is on but no mail server is set (SMTP_HOST)' }
    const from = mail.from || process.env.SMTP_FROM
    if (!from) return { status: 'failed', detail: 'No address to send from: set one on "Who gets emails", or SMTP_FROM' }
    try {
        const info = await service.sendMail({ from, to: mail.to, cc: mail.cc, replyTo: mail.replyTo, subject: mail.subject, text: mail.text })
        return { status: 'sent', detail: `Sent by the mail service (${info.messageId})` }
    } catch (e) {
        return { status: 'failed', detail: `The mail service did not take it: ${e instanceof Error ? e.message.slice(0, 200) : 'unknown error'}` }
    }
}
