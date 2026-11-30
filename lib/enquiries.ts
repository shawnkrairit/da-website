/**
 * One place where website enquiries leave the app.
 *
 * Today no channel is connected, so it answers false: not delivered, and the screen must not say
 * that it was.
 * To deliver for real, connect ONE channel here (for example an email API such as Resend,
 * or a database table), then set ENQUIRY_DELIVERY=on; both the contact form and the prescreens use it.
 */
export type EnquiryRecord = {
    source: 'contact-form' | 'prescreen'
    subject: string
    replyTo: string
    lines: string[]
}

/** True when the enquiry reaches the firm. Personal details are never written to the log. */
export async function deliverEnquiry(record: EnquiryRecord): Promise<boolean> {
    const on = process.env.ENQUIRY_DELIVERY === 'on'
    console.log(`[${record.source}] enquiry received, ${on ? 'handed to the delivery channel' : 'NOT delivered (preview)'}`)
    return on
}
