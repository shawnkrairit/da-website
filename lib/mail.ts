/**
 * The one place an email leaves the app. No email service is connected yet, so every email is written to the
 * enquiry's email log as "not sent", with what it would have said, and the back office shows it.
 *
 * To send for real, connect ONE service here (for example Resend, Amazon SES, or the firm's own Microsoft 365 or
 * Google Workspace through SMTP), send from an address on dejudom.com that the firm's IT has set up for it
 * (SPF and DKIM), and set EMAIL_SENDING=on.
 */
/** `from`: the address set on "Who gets emails" (empty until IT sets one up) */
export type Mail = { to: string[]; cc?: string[]; from?: string; subject: string; text: string; replyTo?: string }
export type MailResult = { status: 'sent' | 'not-sent' | 'failed'; detail: string }

export async function sendMail(mail: Mail): Promise<MailResult> {
    if (process.env.EMAIL_SENDING !== 'on') return { status: 'not-sent', detail: 'No email service is connected yet' }
    void mail
    return { status: 'failed', detail: 'EMAIL_SENDING is on but no email service is connected in lib/mail.ts' }
}
