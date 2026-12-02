/**
 * One place where website enquiries leave the app.
 *
 * Today no channel is connected, so it answers false: not delivered, and the screen must not say
 * that it was.
 * To deliver for real, connect ONE channel here (for example an email API such as Resend,
 * or a database table), then set ENQUIRY_DELIVERY=on; both the contact form and the prescreens use it.
 *
 * Documents sent from a checklist page come with `files`. The send form promises that, unless the sender
 * becomes a client, they are deleted within KEEP_DAYS (30) days of arriving (lib/documents.ts). So put them in
 * private storage (not the public image bucket) with a rule that deletes each file after 30 days, and email the
 * department mailbox links that expire, not attachments: an attachment stays in a mailbox until someone deletes
 * it. When the firm takes the sender on, it moves the files into the client file before the 30 days end.
 * Set DOCUMENT_DELIVERY=on only once that is connected; until then a record with files is not delivered,
 * whatever ENQUIRY_DELIVERY says.
 */
export type EnquiryFile = {
    /** what the firm reads: "Personal documents › Passport" */
    item: string
    name: string
    /** as read from the file itself (lib/documents.ts) */
    type: string
    data: Uint8Array
}

export type EnquiryRecord = {
    source: 'contact-form' | 'prescreen' | 'documents'
    /** the department mailbox it belongs to (data/mailboxes.ts) */
    to: string
    subject: string
    replyTo: string
    lines: string[]
    files?: EnquiryFile[]
}

/** True when the enquiry reaches the firm. Personal details and files are never written to the log. */
export async function deliverEnquiry(record: EnquiryRecord): Promise<boolean> {
    const files = record.files?.length ?? 0
    const on = process.env.ENQUIRY_DELIVERY === 'on' && (files === 0 || process.env.DOCUMENT_DELIVERY === 'on')
    console.log(`[${record.source}] enquiry received${files ? ` with ${files} file(s)` : ''}, ${on ? 'handed to the delivery channel' : 'NOT delivered (preview)'}`)
    return on
}
