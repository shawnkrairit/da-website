/**
 * One place where website enquiries leave the app.
 *
 * With the back office on (ENQUIRY_STORE=on, a database in DATABASE_URL), every enquiry is saved there first and
 * then emailed (lib/inbox.ts): to its department's mailbox, and a note to the sender with a reference number.
 * Saved means delivered: the firm has it, even if an email fails.
 *
 * Documents sent from a checklist page come with `files`. The send form promises that, unless the sender
 * becomes a client, they are deleted within KEEP_DAYS (30) days of arriving (lib/documents.ts). So they go to
 * private storage (lib/storage.ts), never into an email: an attachment stays in a mailbox until someone deletes it.
 * Without private storage, an enquiry with files is not delivered.
 *
 * With the back office off, nothing is delivered and the screen must not say that it was.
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
    /** what it is, as the firm reads it: "Prescreen: LTR visa" */
    kind: string
    /** the sender */
    name: string
    phone?: string
    /** the page's language: the note to the sender is written in it */
    locale?: 'en' | 'th' | 'cn'
    /** the part of the website it came from: "contact:<service key or none>", "prescreen:<key>", "documents:<key>".
     *  The back office's "Who gets emails" page decides which department, and which addresses, that is (lib/routing.ts). */
    route: string
    /** the mailbox the website code names for it: used only if the route is unknown */
    to: string
    subject: string
    replyTo: string
    lines: string[]
    files?: EnquiryFile[]
}

/** True when the enquiry reaches the firm. Personal details and files are never written to the log. */
export async function deliverEnquiry(record: EnquiryRecord): Promise<boolean> {
    const files = record.files?.length ?? 0
    const what = `[${record.source}] enquiry received${files ? ` with ${files} file(s)` : ''}`
    if (process.env.ENQUIRY_STORE !== 'on') {
        console.log(`${what}, NOT delivered (no back office)`)
        return false
    }
    try {
        const { storeEnquiry } = await import('./inbox')
        await storeEnquiry(record)
        console.log(`${what}, saved in the back office`)
        return true
    } catch (e) {
        console.error(`${what}, NOT saved: ${e instanceof Error ? e.name : 'error'}`)
        return false
    }
}
